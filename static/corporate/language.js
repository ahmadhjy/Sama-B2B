'use strict';
(() => {
  const labels = {
  "Language": ["اللغة", "Langue", "Idioma"],
  "Lead guest nationality": ["جنسية النزيل الرئيسي", "Nationalité du client principal", "Nacionalidad del huésped principal"],
  "Choose nationality": ["اختر الجنسية", "Choisir la nationalité", "Seleccionar nacionalidad"],
  "Hotel country": ["بلد الفندق", "Pays de l’hôtel", "País del hotel"],
  "Choose country manually": ["اختر البلد يدوياً", "Choisir le pays manuellement", "Elegir el país manualmente"],
  "Hide country field": ["إخفاء حقل البلد", "Masquer le pays", "Ocultar el país"],
  "Room": ["غرفة", "Chambre", "Habitación"],
  "room": ["غرفة", "chambre", "habitación"],
  "rooms": ["غرف", "chambres", "habitaciones"],
  "guest": ["نزيل", "personne", "huésped"],
  "guests": ["نزلاء", "personnes", "huéspedes"],
  "Children’s ages at check-in": ["أعمار الأطفال عند الوصول", "Âge des enfants à l’arrivée", "Edades de los niños a la llegada"],
  "Done": ["تم", "Terminé", "Listo"],
  "Hotel preferences": ["تفضيلات الفندق", "Préférences d’hôtel", "Preferencias de hotel"],
  "Optional": ["اختياري", "Facultatif", "Opcional"],
  "Hotel name": ["اسم الفندق", "Nom de l’hôtel", "Nombre del hotel"],
  "Near a landmark (optional)": ["قرب معلم (اختياري)", "Près d’un lieu (facultatif)", "Cerca de un lugar (opcional)"],
  "Distance in km": ["المسافة بالكيلومترات", "Distance en km", "Distancia en km"],
  "Board": ["الوجبات", "Repas", "Comidas"],
  "Any meals": ["أي وجبات", "Tous les repas", "Cualquier régimen"],
  "Room only": ["غرفة فقط", "Chambre seule", "Solo habitación"],
  "Breakfast": ["إفطار", "Petit-déjeuner", "Desayuno"],
  "Half board": ["نصف إقامة", "Demi-pension", "Media pensión"],
  "Full board": ["إقامة كاملة", "Pension complète", "Pensión completa"],
  "All inclusive": ["شامل كلياً", "Tout compris", "Todo incluido"],
  "Self catering": ["إعداد الطعام ذاتياً", "Cuisine autonome", "Cocina propia"],
  "Refundability": ["سياسة الإلغاء", "Annulation", "Cancelación"],
  "Any cancellation terms": ["أي شروط إلغاء", "Toutes conditions", "Cualquier condición"],
  "Refundable": ["قابل للاسترداد", "Remboursable", "Reembolsable"],
  "Non-refundable": ["غير قابل للاسترداد", "Non remboursable", "No reembolsable"],
  "Sort": ["ترتيب حسب", "Trier par", "Ordenar por"],
  "Lowest price": ["الأقل سعراً", "Prix croissant", "Menor precio"],
  "Highest price": ["الأعلى سعراً", "Prix décroissant", "Mayor precio"],
  "Highest rating": ["الأعلى تقييماً", "Meilleure note", "Mejor puntuación"],
  "Recommended": ["موصى به", "Recommandés", "Recomendados"],
  "Closest to landmark": ["الأقرب إلى المعلم", "Proximité du lieu", "Más cerca del lugar"],
  "Stars": ["النجوم", "Étoiles", "Estrellas"],
  "Coverage": ["التغطية", "Couverture", "Cobertura"],
  "Choose a country": ["اختر بلداً", "Choisir un pays", "Elegir un país"],
  "Choose a region": ["اختر منطقة", "Choisir une région", "Elegir una región"],
  "Region": ["المنطقة", "Région", "Región"],
  "One country": ["بلد واحد", "Un pays", "Un país"],
  "One region": ["منطقة واحدة", "Une région", "Una región"],
  "Worldwide": ["حول العالم", "Monde entier", "Todo el mundo"],
  "Departure date": ["تاريخ المغادرة", "Date de départ", "Fecha de salida"],
  "Return date": ["تاريخ العودة", "Date de retour", "Fecha de regreso"],
  "Date of birth": ["تاريخ الميلاد", "Date de naissance", "Fecha de nacimiento"],
  "Who’s travelling?": ["من سيسافر؟", "Qui voyage ?", "¿Quién viaja?"],
  "We use each traveller’s date of birth to check eligibility and calculate the quote.": ["نستخدم تاريخ ميلاد كل مسافر للتحقق من الأهلية وحساب السعر.", "La date de naissance de chaque voyageur permet de vérifier son admissibilité et de calculer le tarif.", "Usamos la fecha de nacimiento de cada viajero para verificar los requisitos y calcular el precio."],
  "Travellers": ["المسافرون", "Voyageurs", "Viajeros"],
  "Traveller": ["مسافر", "Voyageur", "Viajero"],
  "Recent orders": ["الطلبات الأخيرة", "Commandes récentes", "Pedidos recientes"],
  "View all →": ["عرض الكل ←", "Tout voir →", "Ver todos →"],
  "Service": ["الخدمة", "Service", "Servicio"],
  "Order": ["الطلب", "Commande", "Pedido"],
  "Credits": ["الرصيد", "Crédits", "Créditos"],
  "Order date": ["تاريخ الطلب", "Date de commande", "Fecha del pedido"],
  "Quoted credits": ["التكلفة بالرصيد", "Crédits prévus", "Créditos cotizados"],
  "Expiry date": ["تاريخ الانتهاء", "Date d’expiration", "Fecha de vencimiento"],
  "Your AI travel assistant is coming soon": ["مساعد السفر الذكي قريباً", "Votre assistant de voyage IA arrive bientôt", "Tu asistente de viajes con IA estará disponible pronto"],
  "Account": ["الحساب", "Compte", "Cuenta"],
  "Skip to content": ["انتقل إلى المحتوى", "Aller au contenu", "Saltar al contenido"],
  "USD · Corporate Account": ["دولار أمريكي · حساب الشركة", "USD · Compte entreprise", "USD · Cuenta corporativa"],
  "Corporate Travel & Expense": ["سفر الشركات والمصروفات", "Voyages et frais professionnels", "Viajes y gastos corporativos"],
  "CORPORATE TRAVEL & EXPENSE": ["سفر الشركات والمصروفات", "VOYAGES ET FRAIS PROFESSIONNELS", "VIAJES Y GASTOS CORPORATIVOS"],
  "Business travel,": ["سفر الأعمال،", "Les voyages d’affaires,", "Viajes de negocios,"],
  "effortlessly governed.": ["بإدارة أسهل.", "gérés en toute simplicité.", "con una gestión sencilla."],
  "Search travel": ["ابحث عن رحلة", "Rechercher un voyage", "Buscar viajes"],
  "Explore the workspace": ["استكشف مساحة العمل", "Explorer l’espace de travail", "Explorar el espacio de trabajo"],
  "FLIGHTS · CORPORATE STAYS · TRAVEL SERVICES": ["الرحلات الجوية · إقامات الشركات · خدمات السفر", "VOLS · SÉJOURS PROFESSIONNELS · SERVICES DE VOYAGE", "VUELOS · ESTANCIAS CORPORATIVAS · SERVICIOS DE VIAJE"],
  "Travel Search": ["البحث عن السفر", "Recherche de voyage", "Búsqueda de viajes"],
  "TRAVEL SEARCH": ["البحث عن السفر", "RECHERCHE DE VOYAGE", "BÚSQUEDA DE VIAJES"],
  "Where to?": ["إلى أين؟", "Où allez-vous ?", "¿Adónde?"],
  "Flights · Hotels · Transfers · eSIM · Insurance": ["رحلات جوية · فنادق · تنقلات · eSIM · تأمين", "Vols · Hôtels · Transferts · eSIM · Assurance", "Vuelos · Hoteles · Traslados · eSIM · Seguros"],
  "Flights": ["الرحلات الجوية", "Vols", "Vuelos"],
  "Corporate Stays": ["إقامات الشركات", "Séjours professionnels", "Estancias corporativas"],
  "Flights + Stay": ["رحلة جوية وإقامة", "Vol + séjour", "Vuelo + estancia"],
  "Airport Transfer": ["التوصيل من وإلى المطار", "Transfert aéroport", "Traslado al aeropuerto"],
  "Trains": ["القطارات", "Trains", "Trenes"],
  "Insurance": ["التأمين", "Assurance", "Seguros"],
  "Visa Assistance": ["المساعدة في التأشيرات", "Assistance visas", "Asistencia para visados"],
  "From": ["من", "Départ de", "Desde"],
  "To": ["إلى", "Arrivée à", "Hasta"],
  "Destination": ["الوجهة", "Destination", "Destino"],
  "Departure": ["المغادرة", "Départ", "Salida"],
  "Return": ["العودة", "Retour", "Regreso"],
  "Check-in": ["تسجيل الوصول", "Arrivée", "Entrada"],
  "Check-out": ["تسجيل المغادرة", "Départ de l’hôtel", "Salida del hotel"],
  "Country of residence": ["بلد الإقامة", "Pays de résidence", "País de residencia"],
  "Destination country": ["بلد الوجهة", "Pays de destination", "País de destino"],
  "Business": ["الأعمال", "Affaires", "Ejecutiva"],
  "Unlimited": ["غير محدود", "Illimité", "Ilimitado"],
  "7 days": ["٧ أيام", "7 jours", "7 días"],
  "e.g. Dubai": ["مثلاً دبي", "P. ex. Dubaï", "P. ej., Dubái"],
  "Traveler": ["مسافر", "voyageur", "viajero"],
  "Travelers": ["مسافرون", "voyageurs", "viajeros"],
  "No matching employees.": ["لا يوجد موظفون مطابقون.", "Aucun employé correspondant.", "No hay empleados que coincidan."],
  "Search": ["بحث", "Rechercher", "Buscar"],
  "Recent searches": ["عمليات البحث الأخيرة", "Recherches récentes", "Búsquedas recientes"],
  "Clear history": ["امسح السجل", "Effacer l’historique", "Borrar historial"],
  "Recent searches restore route and dates, not traveler profiles.": ["تستعيد عمليات البحث السابقة المسار والتواريخ دون ملفات المسافرين.", "Les recherches récentes restaurent le trajet et les dates, pas les profils des voyageurs.", "Las búsquedas recientes recuperan la ruta y las fechas, no los perfiles."],
  "YOUR TRAVEL DESK": ["مكتب سفرك", "VOTRE BUREAU DE VOYAGE", "TU OFICINA DE VIAJES"],
  "The essentials, together.": ["كل الأساسيات في مكان واحد.", "L’essentiel, au même endroit.", "Lo esencial, en un solo lugar."],
  "Explore": ["استكشف", "Explorer", "Explorar"],
  "Build": ["إعداد", "Configurer", "Configurar"],
  "Hotels": ["الفنادق", "Hôtels", "Hoteles"],
  "Travel eSIM": ["بطاقة eSIM للسفر", "eSIM de voyage", "eSIM de viaje"],
  "Find plan options for your destination and data needs.": ["تعرّف على الباقات المناسبة لوجهتك واحتياجاتك.", "Trouvez des forfaits adaptés à votre destination et à vos besoins en données.", "Encuentra planes para tu destino y tus necesidades de datos."],
  "Travel insurance": ["تأمين السفر", "Assurance voyage", "Seguro de viaje"],
  "Understand what to compare before choosing cover.": ["تعرّف على معايير المقارنة قبل اختيار التغطية.", "Découvrez les critères à comparer avant de choisir une couverture.", "Conoce qué comparar antes de elegir la cobertura."],
  "Employee profiles": ["ملفات الموظفين", "Profils des employés", "Perfiles de empleados"],
  "COMPANY WORKSPACE": ["مساحة عمل الشركة", "ESPACE ENTREPRISE", "ESPACIO CORPORATIVO"],
  "See the whole trip.": ["اطّلع على الرحلة بالكامل.", "Le voyage dans son ensemble.", "El viaje, de principio a fin."],
  "Open workspace": ["افتح مساحة العمل", "Ouvrir l’espace de travail", "Abrir espacio de trabajo"],
  "FIELD NOTES": ["نصائح ميدانية", "CONSEILS PRATIQUES", "CONSEJOS PRÁCTICOS"],
  "Leave less to chance.": ["لا تترك الأمور للصدفة.", "Laissez moins de place au hasard.", "Deja menos al azar."],
  "Three small habits that make a business trip smoother.": ["ثلاث عادات بسيطة تسهّل رحلات العمل.", "Trois habitudes simples pour faciliter un déplacement professionnel.", "Tres hábitos sencillos para facilitar un viaje de negocios."],
  "Check the actual door-to-door journey at the time you need to travel. A hotel that looks close on the map can still cost you an hour in traffic.": ["تحقّق من مدة الانتقال الفعلية في وقت رحلتك. قد يبدو الفندق قريباً على الخريطة ومع ذلك يستغرق الوصول ساعة بسبب الازدحام.", "Vérifiez le trajet réel de porte à porte à l’heure prévue. Un hôtel proche sur la carte peut vous coûter une heure dans les embouteillages.", "Comprueba el trayecto real a la hora prevista. Un hotel que parece cercano en el mapa puede suponer una hora de tráfico."],
  "Set up connectivity before departure": ["جهّز اتصالك قبل المغادرة", "Préparez votre connexion avant le départ", "Prepara tu conexión antes de salir"],
  "Confirm phone compatibility and unlock status, then check when your plan starts. Some plans activate at installation; others start when they connect abroad.": ["تحقّق من توافق الهاتف وأنه غير مقفل ثم راجع موعد تفعيل الباقة. بعض الباقات تبدأ عند التثبيت وأخرى عند الاتصال في الخارج.", "Vérifiez la compatibilité et le déverrouillage du téléphone, puis la date d’activation du forfait. Certains s’activent à l’installation, d’autres à la connexion à l’étranger.", "Comprueba la compatibilidad y el desbloqueo del teléfono y cuándo se activa el plan. Algunos se activan al instalarse y otros al conectarse en el extranjero."],
  "Give the itinerary a change plan": ["ضع خطة بديلة للرحلة", "Prévoyez un plan B", "Prepara un plan alternativo"],
  "Keep the cancellation deadline, the local time zone, the organizer’s contact, and a backup arrival option in the same trip brief.": ["اجمع موعد الإلغاء والمنطقة الزمنية المحلية وبيانات المنظّم وخيار الوصول البديل في ملف واحد.", "Regroupez le délai d’annulation, le fuseau horaire local, le contact de l’organisateur et une solution de rechange dans la même fiche.", "Reúne el plazo de cancelación, la zona horaria local, el contacto del organizador y una alternativa en el mismo itinerario."],
  "Employees & Profiles": ["الموظفون والملفات", "Employés et profils", "Empleados y perfiles"],
  "Approvals": ["الموافقات", "Validations", "Aprobaciones"],
  "Accounting & Statements": ["المحاسبة والكشوف", "Comptabilité et relevés", "Contabilidad y estados"],
  "Direct Support": ["الدعم المباشر", "Assistance directe", "Asistencia directa"],
  "Action Alerts": ["تنبيهات الإجراءات", "Alertes de suivi", "Alertas de acción"],
  "No alerts": ["لا توجد تنبيهات", "Aucune alerte", "No hay alertas"],
  "+ Add Employee": ["+ أضف موظفاً", "+ Ajouter un employé", "+ Añadir empleado"],
  "Add Employee": ["أضف موظفاً", "Ajouter un employé", "Añadir empleado"],
  "Edit profile": ["عدّل الملف", "Modifier le profil", "Editar perfil"],
  "Role": ["الدور", "Rôle", "Rol"],
  "Nationality": ["الجنسية", "Nationalité", "Nacionalidad"],
  "Phone": ["الهاتف", "Téléphone", "Teléfono"],
  "Invoice": ["الفاتورة", "Facture", "Factura"],
  "Total": ["المجموع", "Total", "Total"],
  "Date": ["التاريخ", "Date", "Fecha"],
  "Reference": ["المرجع", "Référence", "Referencia"],
  "Amount": ["المبلغ", "Montant", "Importe"],
  "Status": ["الحالة", "Statut", "Estado"],
  "Access": ["الوصول", "Accès", "Acceso"],
  "Support request": ["طلب دعم", "Demande d’assistance", "Solicitud de asistencia"],
  "Booking": ["الحجز", "Réservation", "Reserva"],
  "Other": ["أخرى", "Autre", "Otro"],
  "Subject": ["الموضوع", "Objet", "Asunto"],
  "Message": ["الرسالة", "Message", "Mensaje"],
  "My Support Cases": ["طلبات الدعم الخاصة بي", "Mes demandes d’assistance", "Mis casos de asistencia"],
  "Corporate travel highlights": ["لمحات من سفر الأعمال", "Aperçu des voyages professionnels", "Información de viajes corporativos"],
  "Travel search categories": ["فئات البحث عن السفر", "Catégories de recherche", "Categorías de búsqueda"],
  "Workspace sections": ["أقسام مساحة العمل", "Sections de l’espace", "Secciones del espacio"],
  "My Trips / Requests": ["رحلاتي وطلباتي", "Mes voyages et demandes", "Mis viajes y solicitudes"],
  "My requests": ["طلباتي", "Mes demandes", "Mis solicitudes"],
  "Employee directory": ["دليل الموظفين", "Annuaire des employés", "Directorio de empleados"],
  "Search employees": ["ابحث عن موظف", "Rechercher des employés", "Buscar empleados"],
  "Passport status": ["حالة جواز السفر", "État du passeport", "Estado del pasaporte"],
  "Apply filters": ["تطبيق الفلاتر", "Appliquer les filtres", "Aplicar filtros"],
  "Clear filters": ["مسح الفلاتر", "Effacer les filtres", "Borrar filtros"],
  "All statuses": ["جميع الحالات", "Tous les statuts", "Todos los estados"],
  "Approve": ["موافقة", "Approuver", "Aprobar"],
  "Reject": ["رفض", "Refuser", "Rechazar"],
  "Travel Insurance": ["تأمين السفر", "Assurance voyage", "Seguro de viaje"],
  "Company users": ["مستخدمو الشركة", "Utilisateurs de l’entreprise", "Usuarios de la empresa"],
  "Company workspace": ["مساحة عمل الشركة", "Espace entreprise", "Espacio de empresa"],
  "Company credits": ["رصيد الشركة", "Crédits de l’entreprise", "Créditos de empresa"],
  "Balance & order history →": ["الرصيد وسجل الطلبات ←", "Solde et historique →", "Saldo e historial →"],
  "Monthly spend": ["الإنفاق الشهري", "Dépenses du mois", "Gasto del mes"],
  "Confirmed orders": ["الطلبات المؤكدة", "Commandes confirmées", "Pedidos confirmados"],
  "Your profile": ["الملف الشخصي", "Votre profil", "Tu perfil"],
  "Notifications": ["الإشعارات", "Notifications", "Notificaciones"],
  "Sign out": ["تسجيل الخروج", "Se déconnecter", "Cerrar sesión"],
  "Change password": ["تغيير كلمة المرور", "Modifier le mot de passe", "Cambiar contraseña"],
  "WELCOME BACK": ["أهلاً بعودتك", "BON RETOUR", "BIENVENIDO"],
  "Sign in to HelloSama": ["تسجيل الدخول إلى HelloSama", "Connexion à HelloSama", "Iniciar sesión en HelloSama"],
  "Account number or user ID": ["رقم الحساب أو معرّف المستخدم", "Numéro de compte ou identifiant", "Número de cuenta o usuario"],
  "Password": ["كلمة المرور", "Mot de passe", "Contraseña"],
  "Secure sign in": ["دخول آمن", "Connexion sécurisée", "Acceso seguro"],
  "Coming soon": ["قريباً", "Bientôt disponible", "Próximamente"],
  "Online search for this service is not available yet.": ["البحث عبر الإنترنت لهذه الخدمة غير متاح بعد.", "La recherche en ligne pour ce service sera bientôt disponible.", "La búsqueda en línea para este servicio aún no está disponible."],
  "Adults": ["بالغون", "Adultes", "Adultos"],
  "Sort plans": ["ترتيب الباقات", "Trier les forfaits", "Ordenar planes"],
  "Guests & rooms": ["النزلاء والغرف", "Voyageurs et chambres", "Huéspedes y habitaciones"],
  "Rooms": ["الغرف", "Chambres", "Habitaciones"],
  "Search hotels": ["البحث عن فنادق", "Rechercher des hôtels", "Buscar hoteles"],
  "Find eSIM plans": ["البحث عن باقات eSIM", "Rechercher des forfaits eSIM", "Buscar planes eSIM"],
  "Compare insurance quotes": ["مقارنة عروض التأمين", "Comparer les offres", "Comparar seguros"],
  "Sign in with an owner or HR account to check live offers.": ["سجّل الدخول بحساب المالك أو الموارد البشرية لعرض العروض الحالية.", "Connectez-vous en tant que propriétaire ou RH pour consulter les offres.", "Accede como propietario o RR. HH. para consultar ofertas actuales."],
  "Manage corporate stays, eSIM and travel insurance alongside traveler profiles, company credits and monthly statements.": ["أدِر إقامات العمل وشرائح eSIM وتأمين السفر وملفات المسافرين ورصيد الشركة وكشوف الحساب الشهرية.", "Gérez les séjours, les eSIM, les assurances voyage, les profils, les crédits et les relevés mensuels.", "Gestiona alojamientos, eSIM, seguros de viaje, perfiles, créditos y extractos mensuales."],
  "Explore travel services, profiles, permissions and support.": ["استكشف خدمات السفر والملفات والصلاحيات والدعم.", "Explorez les services de voyage, les profils, les droits et l’assistance.", "Explora servicios de viaje, perfiles, permisos y asistencia."],
  "Explore properties, compare rooms and review rate conditions.": ["اكتشف الفنادق وقارن الغرف وراجع شروط الأسعار.", "Explorez les hôtels, comparez les chambres et consultez les conditions tarifaires.", "Explora alojamientos, compara habitaciones y consulta las condiciones."],
  "Keep contact and travel documents together in your company workspace.": ["احتفظ ببيانات الاتصال ووثائق السفر في مساحة عمل شركتك.", "Conservez coordonnées et documents de voyage dans votre espace entreprise.", "Guarda los contactos y documentos de viaje en el espacio de tu empresa."],
  "Company credits, monthly statements and team roles in one workspace.": ["رصيد الشركة وكشوف الحساب الشهرية وأدوار الفريق في مكان واحد.", "Crédits, relevés mensuels et rôles de l’équipe au même endroit.", "Créditos, extractos mensuales y roles del equipo en un solo lugar."],
  "Check the commute to your meeting": ["تحقّق من وقت الوصول إلى اجتماعك", "Vérifiez le trajet vers votre réunion", "Comprueba el trayecto hasta la reunión"],
  "Your travel, approvals and accounts in one place.": ["رحلاتك وموافقاتك وحساباتك في مكان واحد.", "Voyages, approbations et comptes au même endroit.", "Tus viajes, aprobaciones y cuentas en un solo lugar."],
  "Which login should I use?": ["كيف أسجّل الدخول؟", "Quel identifiant utiliser ?", "¿Qué usuario debo utilizar?"],
  "Company owners": ["أصحاب الشركات", "Propriétaires", "Propietarios"],
  "your accounting client code.": ["رمز العميل المحاسبي.", "votre code client comptable.", "tu código de cliente contable."],
  "Team members and Sama staff": ["أعضاء الفريق وموظفو سما", "Membres et personnel de Sama", "Equipo y personal de Sama"],
  "your individual user ID.": ["معرّف المستخدم الخاص بك.", "votre identifiant personnel.", "tu identificador personal."],
  "Forgot your password? Contact your administrator or": ["نسيت كلمة المرور؟ تواصل مع المسؤول أو", "Mot de passe oublié ? Contactez votre administrateur ou", "¿Olvidaste la contraseña? Contacta con tu administrador o"],
  "Travel agency portal": ["بوابة وكالات السفر", "Portail agences", "Portal de agencias"],
  "Corporate portal": ["بوابة الشركات", "Portail entreprise", "Portal de empresas"],
  "Organisation portal": ["بوابة المنظمات", "Portail organisations", "Portal de organizaciones"],
  "This portal is no longer available.": ["هذه البوابة لم تعد متاحة.", "Ce portail n’est plus disponible.", "Este portal ya no está disponible."]
};
const key = 'hellosama-language';
  const selector = document.getElementById('language');
  const languages = ['en', 'ar', 'fr', 'es'];
  let code;
  const t = text => labels[text]?.[languages.indexOf(code) - 1] || text;
  window.SamaLang = {t};
  // Translate interface copy only. Do not rewrite names, order contents, provider data or field values.
  const nodes = new Map();
  const targets = '[data-i18n], .landing main :is(h1,h2,em,p,button,summary,span,strong,.hero-link), ' +
    '.access-panel :is(label,button,small,span,h2,p,b,strong,#portal-unavailable-note), ' +
    '#search-pane :is(.stay-submit,.service-submit button,.stay-guests summary span,label,.service-party-heading h3,.service-party-heading p,' +
    '.service-filters summary,.service-filters summary small,[data-guest-done]), .corp-table th,' +
    ':is(#search-pane,#landing-search) :is(option[value=""],select:is([name="sort_by"],[name="board"],[name="sort"],[name="refundability"]) option[value])';
  function collectLabels() {
    for (const el of document.querySelectorAll(targets)) {
      if (el.hasAttribute('data-stay-date')) continue;
      for (const node of el.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE || nodes.has(node)) continue;
        const label = node.nodeValue.trim().replace(/:$/, '');
        if (Object.hasOwn(labels, label)) nodes.set(node, [node.nodeValue, label]);
      }
    }
  }
  const captions = new Map(Array.from(document.querySelectorAll('td[data-caption]'), el => [el, el.dataset.caption]));
  function translate(value) {
    code = languages.includes(value) ? value : 'en';
    selector.value = code;
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    collectLabels();
    for (const [node, [original, label]] of nodes) node.nodeValue = original.replace(label, () => t(label));
    for (const [el, caption] of captions) el.dataset.caption = t(caption);
    document.querySelectorAll('#search-pane [data-service-party] legend').forEach((legend, i) => {
      legend.textContent = t(legend.closest('#stay-search') ? 'Room' : 'Traveller') + ' ' + (i + 1);
    });
    document.querySelectorAll('#landing-search [data-stay-date]').forEach((el, i) => {
      el.textContent = t(i ? 'Check-out' : 'Check-in');
    });
    window.dispatchEvent(new Event('sama-language'));
  }
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  translate(saved);
  document.querySelector('#service-count')?.addEventListener('change', () => translate(code));
  selector.addEventListener('change', () => {
    translate(selector.value);
    try { localStorage.setItem(key, code); } catch {}
  });
})();
