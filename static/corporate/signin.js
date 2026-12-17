(() => {
  const menu = document.querySelector('#language');
  const labels = {
    ar: ['مرحباً بعودتك', 'رقم الحساب أو معرّف المستخدم', 'كلمة المرور', 'تسجيل الدخول', 'هل تحتاج إلى مساعدة؟'],
    fr: ['Bon retour', 'Numéro de compte ou identifiant', 'Mot de passe', 'Se connecter', 'Besoin d’aide ?'],
    es: ['Bienvenido', 'Número de cuenta o usuario', 'Contraseña', 'Iniciar sesión', '¿Necesitas ayuda?']
  };
  const fields = [...document.querySelectorAll('h1, label, button, footer span')];
  labels.en = fields.map(field => field.textContent);
  function apply() {
    document.documentElement.lang = menu.value;
    document.documentElement.dir = menu.value === 'ar' ? 'rtl' : 'ltr';
    fields.forEach((field,i) => field.textContent = labels[menu.value][i]);
  }
  try {
    const code = localStorage.getItem('hellosama-language');
    if (Object.hasOwn(labels,code)) menu.value = code;
  } catch {}
  apply();
  menu.addEventListener('change', () => {
    apply();
    try { localStorage.setItem('hellosama-language',menu.value); } catch {}
  });
})();
