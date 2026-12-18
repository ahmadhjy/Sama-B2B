'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const tabs = [...document.querySelectorAll('.portal-tab')];
  const menu = byId('language-options');
  const trigger = byId('language-trigger');
  const toggle = byId('portal-toggle');
  const password = byId('id_password');
  const labels = {
    ar: ['بوابة وكالة السفر','بوابة الشركات','بوابة المنظمات','تسجيل الدخول إلى بوابة الشركات','استخدم رقم حساب الشركة أو معرّف المستخدم الخاص بك.','معرّف الشركة / الموظف','كلمة المرور','تذكرني على هذا الجهاز','نسيت كلمة المرور؟','تسجيل الدخول الآمن','ادخل إلى منصة شركتك الموحدة للسفر والموافقات والعمليات.','جديد في HelloSama؟','طلب دخول الشركات','مساعدة تسجيل الدخول','هذه البوابة لم تعد متاحة.','إظهار','إخفاء','دخول الشركات','يستخدم أصحاب الشركات رمز العميل المحاسبي، ويستخدم أعضاء الفريق وموظفو سما معرّف المستخدم الخاص بهم.'],
    fr: ['Portail agences','Portail entreprise','Portail organisations','Connexion au portail entreprise','Utilisez votre numéro de compte ou votre identifiant personnel.','Identifiant entreprise / employé','Mot de passe','Se souvenir de moi sur cet appareil','Mot de passe oublié ?','Connexion sécurisée','Accédez aux voyages, aux validations et aux opérations de votre entreprise.','Nouveau sur HelloSama ?','Demander un accès entreprise','Aide à la connexion','Ce portail n’est plus disponible.','Afficher','Masquer','ACCÈS ENTREPRISE','Les propriétaires utilisent le code client comptable. Les employés et le personnel de Sama utilisent leur identifiant personnel.'],
    es: ['Portal de agencias','Portal corporativo','Portal de organizaciones','Acceso al portal corporativo','Usa el número de cuenta de la empresa o tu identificador personal.','ID de empresa / empleado','Contraseña','Recordarme en este dispositivo','¿Olvidaste tu contraseña?','Acceso corporativo seguro','Accede a los viajes, aprobaciones y operaciones de tu empresa.','¿Nuevo en HelloSama?','Solicitar acceso corporativo','Ayuda de acceso','Este portal ya no está disponible.','Mostrar','Ocultar','ACCESO CORPORATIVO','Los propietarios usan el código de cliente contable. El equipo y el personal de Sama usan su identificador personal.']
  };
  const fields = [...tabs.map(tab => tab.querySelector('span')),
    ...['#portal-title','.portal-preview','label[for=id_username] span','label[for=id_password]',
      '.portal-remember span','.portal-options a','.portal-submit span','.portal-context',
      '.portal-request-link span','.portal-request-link a','summary','#unavailable'].map(s => document.querySelector(s))];
  labels.en = [...fields.map(field => field.textContent),'Show','Hide','CORPORATE ACCESS',document.querySelector('details p').textContent];
  let lang = 'en', current = 1;
  function showPassword(show) {
    password.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(show));
    toggle.querySelector('span').textContent = labels[lang][show ? 16 : 15];
    toggle.querySelector('svg').style.opacity = show ? '.55' : '1';
  }
  toggle.onclick = () => showPassword(password.type === 'password');
  function select(index) {
    current = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    byId('portal-card').setAttribute('aria-labelledby', tabs[index].id);
    byId('portal-title').textContent = labels[lang][index === 1 ? 3 : index];
    byId('portal-access').textContent = index === 1 ? labels[lang][17] : labels[lang][index].toUpperCase();
    byId('corporate').hidden = index !== 1;
    byId('unavailable').hidden = index === 1;
    if (index !== 1) password.value = '';
    showPassword(false);
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => select(i);
    tab.onkeydown = e => {
      const step = lang === 'ar' ? -1 : 1;
      const next = {ArrowRight:(i+step+3)%3,ArrowLeft:(i-step+3)%3,Home:0,End:2}[e.key];
      if (typeof next !== 'number') return;
      e.preventDefault();
      select(next);
      tabs[next].focus();
    };
  });
  function language(code) {
    lang = Object.hasOwn(labels, code) ? code : 'en';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    fields.forEach((node,i) => node.textContent = labels[lang][i]);
    document.querySelector('details p').textContent = labels[lang][18];
    for (const button of menu.children) {
      const active = button.dataset.language === lang;
      button.setAttribute('aria-pressed',String(active));
      if (active) trigger.replaceChildren(button.firstElementChild.cloneNode(true));
    }
    select(current);
  }
  function openMenu(open) {
    menu.hidden = !open;
    trigger.setAttribute('aria-expanded',String(open));
  }
  trigger.onclick = () => openMenu(menu.hidden);
  for (const button of menu.children) button.onclick = () => {
    language(button.dataset.language);
    try { localStorage.setItem('hellosama-language',lang); } catch {}
    openMenu(false);
    trigger.focus();
  };
  document.addEventListener('click',e => { if (!e.target.closest('.language-control')) openMenu(false); });
  document.addEventListener('keydown',e => { if (e.key === 'Escape' && !menu.hidden) {openMenu(false);trigger.focus();} });
  try { lang = localStorage.getItem('hellosama-language'); } catch {}
  language(lang);
})();
