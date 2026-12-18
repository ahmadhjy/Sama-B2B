from datetime import timedelta
from decimal import Decimal
from unittest.mock import patch

from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone

from . import tests as fixtures
from .models import CreditEntry, CreditWallet, Notification, ServiceOffer, ServiceOrder, SupportCase
from .workspace import searches_key


@override_settings(DEBUG=False, ACCOUNTING_ENABLED=False, SECURE_SSL_REDIRECT=False,
                   SERVICE_ESIM_CHECKOUT=True, SERVICE_TEST_INSURANCE_CHECKOUT=True,
                   SWAN_IMS_SANDBOX=True, SWAN_IMS_API_BASE_URL='https://staging.cygnet-ims.com',
                   PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'])
class WorkspaceTests(TestCase):
    user = fixtures.PortalTests.user
    request = fixtures.PortalTests.request
    signin = fixtures.PortalTests.signin

    def setUp(self):
        fixtures.PortalTests.setUp(self)
        self.hr = self.user('humanresources', 'hr', self.company)
        self.enterContext(patch('portal.middleware.check_company', return_value=True))
        self.enterContext(patch('portal.auth.check_company', return_value=True))
        self.enterContext(patch('portal.providers.available', return_value={
            'hotel': True, 'esim': True, 'insurance': True}))
        self.enterContext(patch('portal.service_suppliers.regions', return_value=[]))

    def offer(self, user, name='Paris stay', sandbox=False):
        return ServiceOffer.objects.create(
            company=user.company, actor=user, kind='insurance' if sandbox else 'esim',
            label=name, price='25.00', currency='USD', credits='0' if sandbox else '25.00',
            sandbox=sandbox, expires=timezone.now()+timedelta(minutes=10),
            payload='{"row": {}, "search": {"births": ["1992-01-22"]}}')

    @patch('portal.service_views.search_rows')
    def test_login_is_private_even_after_invalid_credentials(self, search):
        for url in ('/', '/login/', '/home/', '/services/hotel/', '/support/', '/employees/'):
            page = self.client.get(url, follow=True)
            self.assertContains(page, 'id="access-form"')
            for marker in ('landing-search', 'work-tabs', 'Open workspace', 'Business travel', 'app.js', self.company.name):
                self.assertNotContains(page, marker)
        data = dict(service='hotel', city='Paris', username=self.owner.username, password='invalid')
        failed = self.client.post('/login/', data)
        self.assertContains(failed, 'id="access-form"')
        self.assertNotContains(failed, 'Paris')
        data['password'] = 'TestPass!234'
        self.assertRedirects(self.client.post('/login/', data), '/')
        self.assertContains(self.client.get('/home/'), 'landing-search')
        self.client.post('/logout/')
        self.assertRedirects(self.client.get('/home/'), '/login/?next=/home/')
        search.assert_not_called()

    def test_login_remember_device(self):
        for choice in ('', 'yes'):
            self.client.logout()
            response = self.client.post('/login/', {
                'username': self.owner.username, 'password': 'TestPass!234', 'remember': choice})
            self.assertRedirects(response, '/', fetch_redirect_response=False)
            self.assertEqual(self.client.session.get_expire_at_browser_close(), not choice)

    def test_no_public_or_requester_service_access(self):
        url = reverse('service_catalog', args=['hotel'])
        self.assertRedirects(self.client.get(url), '/login/?next=' + url)
        result = self.client.post(reverse('login'), {
            'username': self.requester.username, 'password': 'TestPass!234', 'service': 'hotel', 'city': 'Paris'})
        self.assertRedirects(result, reverse('dashboard'))
        self.assertEqual(self.client.get(url).status_code, 403)
        self.assertEqual(self.client.post(reverse('clear_searches')).status_code, 403)
        home = self.client.get(reverse('dashboard'))
        self.assertNotContains(home, 'data-category="hotel"')
        self.assertContains(home, 'Your AI travel assistant is coming soon')

    def test_metrics_use_confirmed_live_orders_and_correct_scope(self):
        CreditWallet.objects.create(company=self.company, balance='234.56')
        for actor, label, status in [
            (self.owner, 'Owner order', 'confirmed'), (self.owner, 'Held', 'review'),
            (self.hr, 'HR order', 'confirmed'), (self.outsider, 'Outside order', 'confirmed'),
            (self.hr, 'Released', 'released'), (self.hr, 'Sandbox', 'confirmed')
        ]:
            ServiceOrder.objects.create(offer=self.offer(actor, label, label == 'Sandbox'), status=status)
        older = ServiceOrder.objects.create(offer=self.offer(self.owner, 'Older'), status='confirmed')
        ServiceOrder.objects.filter(pk=older.pk).update(created_at=timezone.now()-timedelta(days=40))
        self.signin(self.owner)
        response = self.client.get(reverse('dashboard'))
        self.assertEqual(response.context['metrics'], dict(monthly=Decimal('50'), confirmed=3, pending=1))
        self.assertContains(response, '234.56')
        self.assertContains(response, 'HR order')
        self.assertNotContains(response, 'Outside order')
        self.assertNotContains(response, 'Sandbox')
        wallet = reverse('service_wallet')
        for status, total in [('monthly', 2), ('live', 3)]:
            purchases = self.client.get(wallet, {'status': status}).context['orders']
            self.assertEqual(purchases.paginator.count, total)
            self.assertTrue(all(not order.offer.sandbox for order in purchases))
            self.assertEqual(older in purchases, status == 'live')
        self.signin(self.hr)
        response = self.client.get(reverse('dashboard'))
        self.assertEqual(response.context['metrics'], dict(monthly=Decimal('25'), confirmed=1, pending=0))
        self.assertNotContains(response, 'Owner order')
        self.assertNotContains(response, 'Employees &amp; Profiles')

    @patch('portal.service_views.search_rows', return_value=([], {}, 0))
    def test_search_history_excludes_personal_details_and_clears(self, search):
        self.signin(self.hr)
        data = dict(start=timezone.localdate()+timedelta(days=2), end=timezone.localdate()+timedelta(days=4),
                    count=1, destination='FR', residence='LB', birth_0='1980-03-04')
        url = reverse('service_catalog', args=['insurance'])
        for _ in range(2):
            response = self.client.post(url, data)
            self.assertContains(response, 'Insurance · France')
        items = self.client.session[searches_key(self.hr)]
        self.assertEqual(len(items), 1)
        self.assertNotIn('1980', str(items))
        self.assertNotIn('birth_', str(items))
        self.assertContains(self.client.get(items[0]['url']), 'value="FR" selected')
        result = self.client.post(reverse('clear_searches'), {'kind': 'insurance'})
        self.assertRedirects(result, url)
        self.assertNotIn(searches_key(self.hr), self.client.session)

    def test_directory_is_company_scoped_and_searchable(self):
        url = reverse('employees')
        for person in (self.hr, self.requester, self.accountant, self.sales):
            self.signin(person)
            self.assertEqual(self.client.get(url).status_code, 403)
        self.signin(self.owner)
        response = self.client.get(url)
        self.assertContains(response, self.hr.email)
        self.assertNotContains(response, self.outsider.email)
        self.assertNotContains(response, self.hr.passport_number)
        response = self.client.get(url, {'q': self.hr.get_full_name(), 'passport': 'On file'})
        self.assertContains(response, self.hr.email)
        self.assertNotContains(response, self.requester.email)

    def test_checkout_profiles_and_shortfall(self):
        for person in (self.owner, self.hr):
            self.signin(person)
            page = self.client.get(reverse('service_checkout', args=[self.offer(person).pk]))
            self.assertContains(page, 'You need 25.00 more credits')
            self.assertNotContains(page, 'Confirm and spend')
            self.assertNotContains(page, self.outsider.email)
            self.assertNotContains(page, self.hr.passport_number)
            profiles = page.context['profiles']
            self.assertEqual(len(profiles), 5 if person == self.owner else 1)
            self.assertIn(person.email, [p['email'] for p in profiles])
        CreditWallet.objects.create(company=self.company, balance='25.00')
        page = self.client.get(reverse('service_checkout', args=[self.offer(self.hr).pk]))
        self.assertContains(page, 'Confirm and spend 25.00')
        self.assertFalse(ServiceOrder.objects.exists())

    @patch('portal.service_suppliers.enabled', return_value=True)
    def test_sandbox_checkout_never_includes_saved_contacts(self, enabled):
        self.signin(self.owner)
        response = self.client.get(reverse('service_checkout', args=[self.offer(self.owner, sandbox=True).pk]))
        self.assertContains(response, 'Issue test policy')
        self.assertNotContains(response, 'profile-options')
        self.assertNotContains(response, self.owner.email)

    def test_support_is_private_and_replies_require_ceo(self):
        other = ServiceOrder.objects.create(offer=self.offer(self.outsider))
        owner_order = ServiceOrder.objects.create(offer=self.offer(self.owner, 'Owner service'))
        self.signin(self.hr)
        url = reverse('support')
        data = {'subject': 'Private case', 'category': 'Booking', 'message': 'Example problem'}
        for order in (other, owner_order):
            self.assertEqual(self.client.post(url, dict(data, order=order.pk)).status_code, 200)
            self.assertFalse(SupportCase.objects.exists())
        own_order = ServiceOrder.objects.create(offer=self.offer(self.hr, 'My service'))
        self.assertRedirects(self.client.post(url, dict(data, order=own_order.pk)), url)
        case = SupportCase.objects.get()
        self.assertEqual(case.company, self.company)
        self.assertEqual(case.author, self.hr)
        self.assertTrue(Notification.objects.filter(user=self.ceo, url=url).exists())
        reply = reverse('support_respond', args=[case.pk])
        outcome = dict(status='resolved', response='Example answer')
        for actor in (self.owner, self.outsider, self.sales):
            self.signin(actor)
            self.assertNotContains(self.client.get(url), data['subject'], status_code=403 if actor == self.sales else 200)
            self.assertEqual(self.client.post(reply, outcome).status_code, 403)
        self.signin(self.ceo)
        self.assertContains(self.client.get(url), data['subject'])
        self.assertRedirects(self.client.post(reply, outcome), url)
        self.assertEqual(self.client.post(reply, outcome).status_code, 404)
        self.signin(self.hr)
        self.assertContains(self.client.get(url), outcome['response'])
        alerts = self.client.get(reverse('notification_count')).json()
        self.assertEqual(alerts['unread'], 1)
        self.assertIn(case.reference, alerts['latest'][0]['text'])
        self.assertRedirects(self.client.get(alerts['latest'][0]['url']), url)

    def test_wallet_filters_pagination_and_support_links(self):
        self.signin(self.hr)
        url = reverse('service_wallet')
        for i in range(16):
            ServiceOrder.objects.create(offer=self.offer(self.hr, f'Local order {i}'), status='confirmed')
        ServiceOrder.objects.create(offer=self.offer(self.owner, 'Owner booking'), status='review')
        ServiceOrder.objects.create(offer=self.offer(self.outsider, 'Other company'), status='review')
        pending = ServiceOrder.objects.create(offer=self.offer(self.hr, 'Awaiting verification'), status='review')
        page = self.client.get(url, {'page': 2})
        self.assertEqual(len(page.context['orders']), 2)
        self.assertEqual(page.context['metrics']['pending'], 1)
        filtered = self.client.get(url, {'status': 'pending'})
        self.assertContains(filtered, 'Awaiting verification')
        self.assertNotContains(filtered, 'Owner booking')
        self.assertNotContains(filtered, 'Local order')
        self.assertContains(self.client.get(url, {'q': str(pending.pk)[:8].upper()}), 'Awaiting verification')
        self.assertEqual(list(self.client.get(url, {'q': str(pending.pk)}).context['orders']), [pending])
        self.assertNotContains(self.client.get(url, {'service': 'hotel'}), 'Awaiting verification')
        order_page = self.client.get(reverse('service_order', args=[pending.pk]))
        self.assertContains(order_page, 'Credits reserved')
        link = self.client.get(reverse('support'), {'order': str(pending.pk), 'category': 'Booking'})
        self.assertContains(link, f'value="{pending.pk}" selected')
        self.signin(self.ceo)
        admin = self.client.get(reverse('service_admin_wallet', args=[self.company.pk]), {'status': 'pending'})
        self.assertContains(admin, 'Owner booking')
        self.assertNotContains(admin, 'Other company')

    def test_order_charge_uses_actual_ledger_after_partial_refund(self):
        self.signin(self.owner)
        order = ServiceOrder.objects.create(offer=self.offer(self.hr), status='cancelled')
        wallet = CreditWallet.objects.create(company=self.company, balance='87.50')
        CreditEntry.objects.create(actor=self.hr, order=order, wallet=wallet, kind='purchase', amount='-25.00')
        CreditEntry.objects.create(actor=self.ceo, order=order, wallet=wallet, kind='release', amount='12.50')
        page = self.client.get(reverse('service_order', args=[order.pk]))
        self.assertEqual(page.context['net_credits'], Decimal('12.50'))
        self.assertContains(page, '+12.50')
        self.assertContains(page, '-25.00')
        self.assertContains(self.client.get(reverse('service_wallet')), 'Paris stay')
        self.signin(self.hr)
        self.assertContains(self.client.get(reverse('service_wallet')), '+12.50')
        self.signin(self.outsider)
        self.assertEqual(self.client.get(reverse('service_order', args=[order.pk])).status_code, 404)
