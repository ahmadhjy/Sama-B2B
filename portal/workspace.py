"""Company workspace navigation, safe search shortcuts and private support inbox."""
from datetime import timedelta
from urllib.parse import urlencode
from uuid import UUID

from django import forms
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied
from django.core.paginator import Paginator
from django.db import transaction
from django.db.models import Count, Exists, OuterRef, Q, Sum
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from django.views.decorators.debug import sensitive_post_parameters
from django.views.decorators.http import require_GET, require_POST, require_http_methods

from .auth import allow_attempt
from .models import Attachment, Audit, CreditEntry, Notification, ServiceOrder, SupportCase, User
from .permissions import ai_requests_coming_soon, can_finance, is_ceo
from .service_credits import allowed

# The same destinations and glyphs appear before and after sign-in.
SEARCH_TABS = (
    ('flights', 'Flights', 'm2 16 20-5-1-3h-4l-5 2-5-6-3 1 3 7-5 2zM3 21h18'),
    ('hotel', 'Corporate Stays', 'M3 19v-8m18 8v-5a2 2 0 0 0-2-2H3m0 5h18M6 12V8h5v4'),
    ('package', 'Flights + Stay', 'm12 2 8 4v12l-8 4-8-4V6zM4 6l8 4 8-4m-8 4v12'),
    ('transfers', 'Airport Transfer', 'M3 7h17l-4-4m5 14H4l4 4M20 7l-4 4M4 17l4-4'),
    ('trains', 'Trains', 'M5 17V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zm0-5h14m-10 7-2 3m8-3 2 3M8 16h1m6 0h1'),
    ('esim', 'eSIM', 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zm3 16h2m0-12-3 4h4l-3 4'),
    ('insurance', 'Travel Insurance', 'm12 22 4-3a8 8 0 0 0 3-6V5l-7-3-7 3v8a8 8 0 0 0 3 6zM9 12l2 2 4-5'),
    ('visa', 'Visa Assistance', 'M6 3h10l3 3v15H6zM16 3v4h3M9 11h7m-7 4h7'),
)


def navigation(request):
    user = request.user
    page = getattr(request.resolver_match, 'url_name', '')
    tabs = []

    def tab(title, route, *aliases, url=None, active=None):
        current = page in (route, *aliases) if active is None else active
        tabs.append((title, url or reverse(route), current))

    if user.is_sama:
        tab('Overview', 'dashboard')
        if user.role != User.Role.FINANCE:
            tab('Requests', 'requests', 'request_detail', 'request_files')
            tab('Request queue', 'queue')
        if is_ceo(user):
            tab('Travel overview', 'travel_overview')
            tab('People & access', 'team', 'team_new', 'team_edit', 'team_password', 'team_delete')
            tab('Company accounts', 'companies', 'company_create', 'service_admin_wallet')
            tab('Service review', 'service_review_queue', 'service_reconcile', 'service_order')
            tab('Direct Support', 'support')
            tab('Incoming email', 'mail_review')
            tab('Operations', 'operations')
    else:
        if allowed(user):
            tab('Home', 'workspace_home')
            tab('Travel Search', 'dashboard', 'service_catalog', 'hotel_detail', 'hotel_terms', 'service_checkout')
        elif user.role != User.Role.ACCOUNTANT or not ai_requests_coming_soon(user):
            tab('Home', 'dashboard')
        if user.role == User.Role.OWNER:
            tab('Employees & Profiles', 'employees')
        if user.can_approve or user.role == User.Role.OWNER:
            tab('Approvals', 'requests', url=reverse('requests') + '?status=awaiting_approval',
                active=page == 'requests' and request.GET.get('status') == 'awaiting_approval')
        if user.role == User.Role.REQUESTER:
            tab('My Trips / Requests', 'requests', 'request_detail')
    if can_finance(user):
        tab('Accounting & Statements', 'finance', active=page == 'finance' or (
            user.role == User.Role.ACCOUNTANT and page == 'dashboard' and ai_requests_coming_soon(user)))
    if user.role == User.Role.OWNER:
        tab('Company users', 'team', 'team_new', 'team_edit')
    if allowed(user):
        tab('Company credits', 'service_wallet', 'service_order', 'service_esim_options')
    if user.company_id:
        tab('Direct Support', 'support')
    return tabs


def visible_orders(user):
    orders = ServiceOrder.objects.filter(offer__company_id=user.company_id)
    return orders if user.role == User.Role.OWNER else orders.filter(offer__actor=user)


def confirmed_this_month():
    today = timezone.localdate()
    return Q(status='confirmed', offer__sandbox=False, created_at__date__range=(today.replace(day=1), today))


def order_metrics(orders):
    return orders.filter(offer__sandbox=False).aggregate(
        confirmed=Count('id', filter=Q(status='confirmed')),
        pending=Count('id', filter=Q(status__in=['processing', 'review'])),
        monthly=Sum('offer__credits', filter=confirmed_this_month()),
    )


def wallet_history(request, company):
    user = request.user
    if is_ceo(user):
        orders = ServiceOrder.objects.filter(offer__company=company)
    elif allowed(user) and user.company_id == company.pk:
        orders = visible_orders(user)
    else:
        raise PermissionDenied
    entries = CreditEntry.objects.filter(wallet_id=company.pk).select_related('order__offer').defer(
        'order__delivery', 'order__offer__payload')
    if user.role == User.Role.HR:
        # A release may have been made by Sama on behalf of the purchaser.
        entries = entries.filter(order__offer__actor=user)
    metrics = order_metrics(orders)
    orders = orders.select_related('offer').defer('delivery', 'offer__payload')
    query = request.GET.get('q', '').strip()[:100]
    if query:
        match = Q(offer__label__icontains=query) | Q(provider_reference__icontains=query)
        if len(query) <= 8 and all(c in '0123456789abcdef' for c in query.lower()):
            match |= Q(pk__istartswith=query)
        elif len(query) in (32, 36):
            try:
                match |= Q(pk=UUID(query))
            except ValueError:
                pass  # The query may still be a provider reference or label.
        orders = orders.filter(match)
    kind = request.GET.get('service')
    if kind in ('hotel', 'esim', 'insurance'):
        orders = orders.filter(offer__kind=kind)
    status = request.GET.get('status')
    options = ServiceOrder._meta.get_field('status').choices
    if status in dict(options):
        orders = orders.filter(status=status)
    elif status == 'monthly':
        orders = orders.filter(confirmed_this_month())
    elif status == 'live':
        orders = orders.filter(status='confirmed', offer__sandbox=False)
    elif status == 'pending':
        orders = orders.filter(status__in=['processing', 'review'], offer__sandbox=False)
    elif status == 'cancellation':
        orders = orders.filter(status='confirmed', cancellation_requested_at__isnull=False)
    return dict(metrics=metrics, q=query, statuses=options,
                orders=Paginator(orders.order_by('-created_at', '-pk'), 15).get_page(request.GET.get('page')),
                entries=Paginator(entries.order_by('-created_at', '-pk'), 15).get_page(request.GET.get('activity')))


def search_preferences(kind, data):
    # Reuse search preferences only. Never put names, ages, tokens or birth dates in URLs.
    keys = {'hotel': ('city', 'destination', 'start', 'end', 'count', 'nationality', *(f'adults_{i}' for i in range(10))),
            'esim': ('destination', 'bundle_category', 'region_code', 'sort_by'),
            'insurance': ('destination', 'residence', 'start', 'end', 'count')}[kind]
    return {key: str(data[key])[:100] for key in keys if data.get(key)}


def search_url(kind, data):
    params = search_preferences(kind, data)
    return reverse('service_catalog', args=[kind]) + ('?' + urlencode(params) if params else '')


def searches_key(user):
    return f'travel_searches:{user.company_id}:{user.pk}'


def search_context(request, kind, form, searched):
    key = searches_key(request.user)
    recent = request.session.get(key, [])
    if searched:
        fields = form.cleaned_data
        place = dict(form.fields['destination'].choices).get(fields.get('destination'), '')
        if kind == 'esim':
            if fields['bundle_category'] == 'region':
                place = dict(form.fields['region_code'].choices).get(fields['region_code'])
            if fields['bundle_category'] == 'global':
                place = 'Worldwide'
        if kind == 'hotel':
            place = f"{fields['city']}, {place}"
        label = {'hotel': 'Hotels', 'esim': 'eSIM', 'insurance': 'Insurance'}[kind]
        dates = f" · {fields['start']:%d %b} – {fields['end']:%d %b %Y}" if 'start' in fields else ''
        item = {'url': search_url(kind, form.data), 'label': f'{label} · {place}{dates}'}
        recent = [item] + [r for r in recent if r['url'] != item['url']][:6]
        request.session[key] = recent
    orders = visible_orders(request.user).filter(offer__sandbox=False)
    return {'recent_searches': recent, 'metrics': order_metrics(orders),
            'recent_orders': orders.select_related('offer').defer('delivery', 'offer__payload').order_by('-created_at')[:5]}


@login_required
@require_POST
def clear_searches(request):
    if not allowed(request.user):
        raise PermissionDenied
    request.session.pop(searches_key(request.user), None)
    kind = request.POST.get('kind')
    return redirect('service_catalog', kind=kind if kind in ('hotel', 'esim', 'insurance') else 'hotel')


@login_required
@require_GET
def employees(request):
    if request.user.role != User.Role.OWNER or not request.user.company_id:
        raise PermissionDenied
    members = User.objects.filter(company=request.user.company, removed_at__isnull=True).defer(
        'passport_number', 'password').annotate(has_file=Exists(Attachment.objects.filter(passport_owner=OuterRef('pk'))))
    query = request.GET.get('q', '')[:100].strip()
    for word in query.split():
        members = members.filter(Q(first_name__icontains=word) | Q(last_name__icontains=word) |
                                 Q(username__icontains=word) | Q(email__icontains=word))
    today = timezone.localdate()
    soon = today + timedelta(days=180)
    conditions = {
        'Missing': Q(has_file=False) | Q(passport_expiry__isnull=True),
        'Expired': Q(has_file=True, passport_expiry__lte=today),
        'Expiring soon': Q(has_file=True, passport_expiry__gt=today, passport_expiry__lte=soon),
        'On file': Q(has_file=True, passport_expiry__gt=soon),
    }
    status = request.GET.get('passport')
    if status in conditions:
        members = members.filter(conditions[status])
    page = Paginator(members.order_by('first_name', 'last_name', 'pk'), 25).get_page(request.GET.get('page'))
    for member in page:
        expiry = member.passport_expiry
        member.document_status = ('Missing' if not member.has_file or not expiry else 'Expired' if expiry <= today
                                  else 'Expiring soon' if expiry <= soon else 'On file')
    return render(request, 'portal/employees.html', {'page_title': 'Employees & Profiles', 'page': page,
                  'statuses': conditions.keys(), 'q': query})


class CaseForm(forms.ModelForm):
    class Meta:
        model = SupportCase
        fields = ['category', 'order', 'subject', 'message', 'urgent']
        labels = {'order': 'Service order (optional)', 'urgent': 'Urgent / In-transit emergency'}
        widgets = {'subject': forms.TextInput(), 'message': forms.Textarea(attrs={'rows': 4})}

    def __init__(self, user, *args):
        super().__init__(*args)
        self.fields['order'].queryset = (visible_orders(user).select_related('offer').defer(
            'delivery', 'offer__payload').order_by('-created_at') if allowed(user) else ServiceOrder.objects.none())
        self.fields['order'].label_from_instance = lambda order: f'{order.offer.label} · {str(order.pk)[:8]}'
        if not allowed(user):
            self.fields.pop('order')


@login_required
@sensitive_post_parameters()
@require_http_methods(['GET', 'POST'])
def support(request):
    user = request.user
    cases = SupportCase.objects.select_related('author', 'company', 'order__offer').defer(
        'author__passport_number', 'order__delivery', 'order__offer__payload')
    form = None
    if is_ceo(user):
        if request.method != 'GET':
            raise PermissionDenied
        cases = cases.exclude(status='resolved') if request.GET.get('status') != 'resolved' else cases.filter(status='resolved')
    elif user.company_id:
        cases = cases.filter(company_id=user.company_id, author=user)
        form = CaseForm(user, request.POST if request.method == 'POST' else None)
        if request.method == 'GET':
            if request.GET.get('category') in dict(form.fields['category'].choices):
                form.initial['category'] = request.GET['category']
            if 'order' in form.fields and request.GET.get('order'):
                form.initial['order'] = request.GET['order'][:36]
        if request.method == 'POST' and form.is_valid():
            if not allow_attempt(f'support:{user.pk}', 12, 3600):
                form.add_error(None, 'Please wait before opening another case.')
            else:
                with transaction.atomic():
                    case = form.save(commit=False)
                    case.company, case.author = user.company, user
                    case.save()
                    staff = User.objects.filter(role=User.Role.CEO, company__isnull=True, is_active=True, removed_at__isnull=True)
                    Notification.objects.bulk_create([Notification(
                        user=admin, url=reverse('support'), text=('Urgent · ' if case.urgent else '') +
                        f'{case.reference} · New support case from {user.company.name}'[:210]) for admin in staff])
                    Audit.objects.create(actor=user, action='support_opened', target=case.reference)
                messages.success(request, f'{case.reference} was sent to the Sama support inbox.')
                return redirect('support')
    else:
        raise PermissionDenied
    page = Paginator(cases.order_by('-urgent', '-updated_at'), 20).get_page(request.GET.get('page'))
    for case in page:
        case.show_order = case.order_id and (is_ceo(user) or (
            allowed(user) and case.order.offer.company_id == user.company_id and
            (user.role == User.Role.OWNER or case.order.offer.actor_id == user.pk)))
    return render(request, 'portal/support.html', {'page_title': 'Direct Support', 'form': form, 'page': page})


@login_required
@require_POST
@sensitive_post_parameters()
@transaction.atomic
def respond(request, case_id):
    if not is_ceo(request.user):
        raise PermissionDenied
    case = get_object_or_404(SupportCase.objects.select_for_update().exclude(status='resolved'), pk=case_id)
    response = request.POST.get('response', '').strip()
    status = request.POST.get('status')
    if status not in ('review', 'resolved') or not 1 <= len(response) <= 2000:
        messages.error(request, 'Choose a status and enter a response of up to 2,000 characters.')
    else:
        case.status, case.response = status, response
        case.save()
        Audit.objects.create(actor=request.user, action='support_' + status, target=case.reference)
        if case.author.company_id == case.company_id and case.author.is_active:
            Notification.objects.create(user=case.author, url=reverse('support'), text=f'{case.reference} · {case.get_status_display()}')
        messages.success(request, f'{case.reference} updated.')
    return redirect('support')
