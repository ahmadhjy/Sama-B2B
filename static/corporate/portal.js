'use strict';
(() => {
  const one = (selector, parent = document) => parent.querySelector(selector);
  const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const menus = all('[data-menu]');
  function closeMenus(except) {
    for (const trigger of menus) {
      if (trigger === except) continue;
      document.getElementById(trigger.getAttribute('aria-controls')).hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    }
  }
  for (const button of menus) button.addEventListener('click', () => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    closeMenus(button);
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-menu], .menu-panel')) closeMenus();
    const details = one('.stay-guests[open]');
    if (details && !details.contains(event.target)) details.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    one('[data-menu][aria-expanded=true]')?.focus();
    closeMenus();
    const guests = one('.stay-guests[open]');
    if (guests) {
      guests.open = false;
      one('summary', guests).focus();
    }
  });
  const workTabs = one('#work-tabs');
  const menu = one('.sections-wrap');
  if (workTabs && menu && workTabs.children.length) {
    const activePage = one('.work-tab[aria-current]');
    function fadeEdges() {
      const viewport = workTabs.getBoundingClientRect();
      const first = workTabs.firstElementChild.getBoundingClientRect();
      const last = workTabs.lastElementChild.getBoundingClientRect();
      workTabs.classList.toggle('faded-left', Math.min(first.left, last.left) < viewport.left - 1);
      workTabs.classList.toggle('faded-right', Math.max(first.right, last.right) > viewport.right + 1);
    }
    function sizeNavigation() {
      const needed = [...workTabs.children].reduce((width, tab) => width + tab.getBoundingClientRect().width, 0)
        + (workTabs.children.length - 1) * parseFloat(getComputedStyle(workTabs).columnGap);
      menu.hidden = needed <= workTabs.parentElement.clientWidth;
      if (menu.hidden && !one('#sections-menu').hidden) closeMenus();
      if (activePage && !menu.hidden) {
        const viewport = workTabs.getBoundingClientRect(), tab = activePage.getBoundingClientRect();
        workTabs.scrollLeft += (tab.left + tab.right - viewport.left - viewport.right) / 2;
      }
      fadeEdges();
    }
    workTabs.addEventListener('scroll', fadeEdges, {passive:true});
    window.addEventListener('resize', sizeNavigation);
    window.addEventListener('sama-language', sizeNavigation);
    sizeNavigation();
  }

  // Enhance real account forms. A direct link or failed fetch still opens the normal page.
  const drawer = one('#profile-modal');
  for (const link of all('[data-drawer]')) link.addEventListener('click', async event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    drawer.dataset.loading = link.href;
    drawer.showModal();
    one('#drawer-title').textContent = link.textContent.trim();
    const body = one('#profile-body');
    body.textContent = 'Loading…';
    try {
      const response = await fetch(link.href);
      if (!response.ok || response.redirected) throw Error();
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      const form = one('#main-content .form-card form', doc);
      if (!form) throw Error();
      if (!drawer.open || drawer.dataset.loading !== link.href) return;
      form.action = link.href;
      one('.form-actions a', form)?.addEventListener('click', e => { e.preventDefault(); drawer.close(); });
      one('#drawer-title').textContent = one('.page-heading h1', doc).textContent;
      body.replaceChildren(form);
      one('input:not([type=hidden])', form)?.focus();
    } catch {
      if (drawer.open && drawer.dataset.loading === link.href) location.assign(link.href);
    }
  });

  const sign = one('#sign-in');
  const search = one('#landing-search');
  let login, active = one('[data-category][aria-current]')?.dataset.category;
  if (sign && typeof HTMLDialogElement !== 'undefined') {
    login = document.createElement('dialog');
    login.className = 'login-modal';
    login.setAttribute('aria-label', 'Sign in to HelloSama');
    sign.before(login);
    login.append(sign);
    one('[data-close]', login).hidden = false;
    const form = one('#access-form');
    login.addEventListener('close', () => {
      all('[data-prefill]', form).forEach(node => node.remove());
    });
    function openLogin(values = null) {
      closeMenus();
      if (values) {
        all('[data-prefill]', form).forEach(node => node.remove());
        values.set('service', active);
        for (const [name, value] of values) {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = name;
          input.value = value;
          input.dataset.prefill = '';
          form.append(input);
        }
      }
      one('[data-portal-choice=corporate]').click();
      login.showModal();
      one('#id_username').focus();
    }
    for (const link of all('[data-login]')) link.addEventListener('click', event => {
      event.preventDefault();
      openLogin();
    });
    search.addEventListener('submit', event => {
      event.preventDefault();
      openLogin(new FormData(search));
    });
    if (sign.hasAttribute('data-prompt') || location.hash === '#sign-in') openLogin();
  }
  for (const button of all('[data-close]')) button.addEventListener('click', () => button.closest('dialog').close());
  for (const dialog of [login, drawer]) dialog?.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });

  const scenes = all('.hero-scenes span');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, timer;
  function rotate() {
    clearInterval(timer);
    if (!scenes.length || document.hidden || motion.matches) return;
    timer = setInterval(() => {
      scenes[index].removeAttribute('data-active');
      index = (index + 1) % scenes.length;
      scenes[index].setAttribute('data-active', '');
    }, 3000);
  }
  rotate();
  motion.addEventListener('change', rotate);
  document.addEventListener('visibilitychange', rotate);
  for (const tile of all('.tile')) tile.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || motion.matches) return;
    const rect = tile.getBoundingClientRect();
    tile.style.setProperty('--x', (e.clientX - rect.left) + 'px');
    tile.style.setProperty('--y', (e.clientY - rect.top) + 'px');
  });

  const profileData = one('#profile-options');
  if (profileData) {
    const profiles = JSON.parse(profileData.textContent);
    for (const box of all('[data-person]')) {
      const contact = box.dataset.person === 'contact';
      const select = document.createElement('select');
      select.setAttribute('aria-label', contact ? 'Fill contact from profile' : 'Fill guest name from profile');
      select.add(new Option(contact ? 'Use saved contact details…' : 'Use a saved name…', ''));
      profiles.forEach((person, i) => {
        const name = [person.first_name, person.last_name].join(' ').trim();
        if ((contact && person.email) || (!contact && name)) {
          select.add(new Option(name + (person.email ? ' · ' + person.email : ''), i));
        }
      });
      if (select.options.length === 1) continue;
      const fields = box.nextElementSibling;
      select.addEventListener('change', () => {
        const p = profiles[select.value];
        if (!p) return;
        const fill = (selector, value) => {
          const input = one(selector, fields);
          if (input) input.value = value || '';
        };
        if (contact) {
          fill('[name=email]', p.email);
          fill('[name=name]', [p.first_name, p.last_name].join(' ').trim());
          // Hotel rates may require a separate, verified dialling prefix.
          if (!one('[name=phone_prefix]', fields)) fill('[name=phone]', p.phone);
        } else {
          fill('[name$=_firstName],[name$=_first_name]', p.first_name);
          fill('[name$=_lastName],[name$=_last_name]', p.last_name);
        }
        select.value = '';
      });
      box.append(select);
      box.hidden = false;
    }
  }

  const rail = one('.tabs-rail');
  if (!rail) return;
  const scroller = one('.tab-scroll');
  const tabs = all('[data-category]');
  const supported = ['hotel', 'insurance', 'esim'];
  const original = active;
  function reveal(tab) {
    const box = scroller.getBoundingClientRect(), item = tab.getBoundingClientRect();
    if (item.left < box.left + 45) scroller.scrollLeft += item.left - box.left - 45;
    else if (item.right > box.right - 45) scroller.scrollLeft += item.right - box.right + 45;
  }
  function peeks() {
    const box = scroller.getBoundingClientRect();
    for (const side of ['left', 'right']) {
      const button = one('.peek-' + side);
      const hidden = tabs.some(tab => side === 'left' ? tab.getBoundingClientRect().left < box.left - 2 :
        tab.getBoundingClientRect().right > box.right + 2);
      button.hidden = !hidden;
      rail.toggleAttribute('data-' + side, hidden);
    }
  }
  for (const button of all('.tab-peek')) button.addEventListener('click', () => {
    scroller.scrollBy({left: (button.classList.contains('peek-left') ? -1 : 1) * scroller.clientWidth * .65});
  });
  function activate(tab) {
    active = tab.dataset.category;
    for (const item of tabs) item.removeAttribute('aria-current');
    tab.setAttribute('aria-current','page');
    reveal(tab);
    const upcoming = !supported.includes(active);
    one('#upcoming').hidden = !upcoming;
    one('[data-coming-label]').textContent = tab.textContent.trim();
    one('#search-pane').hidden = upcoming;
    for (const section of all('.stay-results, .service-results, .stay-explore, .travel-catalog .pagination')) section.hidden = upcoming;
    if (!search || upcoming) return;
    for (const label of all('[data-for]', search)) {
      label.hidden = !label.dataset.for.split(' ').includes(active);
      one('input,select', label).disabled = label.hidden;
    }
    const dates = active === 'insurance' ? ['Departure', 'Return'] : ['Check-in', 'Check-out'];
    all('[data-stay-date]').forEach((label, i) => { label.textContent = window.SamaLang.t(dates[i]); });
  }
  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener('click', e => {
      const code = tab.dataset.category;
      if (!search && supported.includes(code) && code !== original) return;
      e.preventDefault();
      activate(tab);
    });
    tab.addEventListener('keydown', e => {
      const right = document.documentElement.dir === 'rtl' ? -1 : 1;
      const next = {ArrowLeft:i-right, ArrowRight:i+right, Home:0, End:tabs.length-1}[e.key];
      if (next === undefined) return;
      e.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      target.focus({preventScroll:true});
      reveal(target);
      if (search) activate(target);
    });
  }
  for (const tile of all('[data-search]')) tile.addEventListener('click', () => {
    const tab = tabs.find(t => t.dataset.category === tile.dataset.search);
    activate(tab);
    tab.focus({preventScroll:true});
    one('#search').scrollIntoView();
  });
  const start = one('input[name=start]', one('#search-pane'));
  const end = one('input[name=end]', one('#search-pane'));
  if (start && end && !one('#stay-search')) {
    const validate = () => {
      const date = start.valueAsDate;
      if (date) date.setUTCDate(date.getUTCDate() + 1);
      end.min = date ? date.toISOString().slice(0, 10) : start.min;
    };
    start.addEventListener('change', validate);
    validate();
  }
  new ResizeObserver(peeks).observe(scroller);
  scroller.addEventListener('scroll', peeks, {passive:true});
  reveal(one('[data-category][aria-current]'));
  window.addEventListener('sama-language', () => { activate(one('[data-category][aria-current]')); peeks(); });
})();
