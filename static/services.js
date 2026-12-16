(() => {
  const form = document.querySelector('[data-service-form]');
  if (!form) return;
  const coverage = form.querySelectorAll('[name="bundle_category"]');
  const showCoverage = () => {
    const selected = form.querySelector('[name="bundle_category"]:checked');
    for (const group of form.querySelectorAll('[data-coverage]')) {
      group.hidden = !!selected && selected.value !== group.dataset.coverage;
      group.querySelector('select').disabled = group.hidden;
    }
  };
  coverage.forEach(input => input.addEventListener('change', showCoverage));
  showCoverage();

  const results = document.querySelector('#service-results, #stay-results');
  if (results && (!location.hash || location.hash === '#' + results.id)) {
    window.addEventListener('pageshow', event => {
      if (event.persisted || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
      requestAnimationFrame(() => {
        const header = document.querySelector('.masthead');
        const offset = header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
        results.style.minHeight = 'calc(100dvh - ' + (offset + 16) + 'px)';
        results.focus({preventScroll:true});
        window.scrollTo({top:window.scrollY + results.getBoundingClientRect().top - offset - 16, behavior:'instant'});
      });
    });
  }

  const party = form.querySelector('[data-service-party]');
  if (!party?.firstElementChild) return;
  const count = form.querySelector('#service-count');
  const groups = Array.from(party.children);
  const example = groups[0].cloneNode(true);
  form.querySelector('[data-count-fallback]').hidden = true;
  const updateParty = () => {
    const total = Number(count.value);
    for (let index = 0; index < total; index++) {
      if (groups[index]) continue;
      const group = example.cloneNode(true);
      group.querySelector('legend').textContent = (form.dataset.serviceForm === 'hotel' ? 'Room ' : 'Traveller ') + (index + 1);
      group.querySelectorAll('.errorlist').forEach(error => error.remove());
      for (const input of group.querySelectorAll('input')) {
        const oldId = input.id;
        input.name = input.name.replace(/_0$/, '_' + index);
        input.id = 'id_' + input.name;
        input.value = input.name.startsWith('adults_') ? '1' : '';
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
        const label = [...group.querySelectorAll('label')].find(label => label.htmlFor === oldId);
        if (label) label.htmlFor = input.id;
        if (input.name.startsWith('birth_') && label) label.textContent = 'Date of birth:';
      }
      groups[index] = group;
      party.append(group);
    }
    groups.forEach((group, index) => {
      group.hidden = index >= total;
      group.disabled = group.hidden;
    });
  };
  count.addEventListener('change', updateParty);
  updateParty();
})();
