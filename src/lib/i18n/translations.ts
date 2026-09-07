export interface Translations {
  // Topbar
  topbar: {
    currency: string;
    account: string;
    cart: string;
    welcomeGuest: string;
    signInHint: string;
    signIn: string;
    myBookings: string;
    savedTrips: string;
  };
  // Navbar
  nav: {
    home: string;
    packages: string;
    transport: string;
    shop: string;
    about: string;
    blog: string;
    exploreTrips: string;
  };
  // Hero
  hero: {
    badge: string;
    headlinePart1: string;
    headlineHighlight: string;
    headlinePart2: string;
    subtitle: string;
    locationLabel: string;
    locationPlaceholder: string;
    dateLabel: string;
    guestsLabel: string;
    guest1: string;
    guests2: string;
    guests4: string;
    searchBtn: string;
    rating: string;
    reviews: string;
    guaranteed: string;
    protection: string;
    destinations: string;
  };
  // Feature Cards
  features: {
    sectionTag: string;
    sectionTitle: string;
    sectionSubtitle: string;
    card1Title: string;
    card1Desc: string;
    card2Title: string;
    card2Desc: string;
    card3Title: string;
    card3Desc: string;
    learnMore: string;
  };
  // Offer Section
  offer: {
    sectionTag: string;
    sectionTitle: string;
    sectionSubtitle: string;
    fromText: string;
    perPerson: string;
    bookNow: string;
    viewAll: string;
  };
  // About Section (homepage)
  aboutSection: {
    tag: string;
    title: string;
    subtitle: string;
    stat1Label: string;
    stat2Label: string;
    stat3Label: string;
    learnMore: string;
  };
  // Blog Section (homepage)
  blogSection: {
    tag: string;
    title: string;
    subtitle: string;
    readMore: string;
    viewAll: string;
    minRead: string;
  };
  // Cart Drawer
  cart: {
    title: string;
    item: string;
    items: string;
    emptyTitle: string;
    emptySubtitle: string;
    browseBtn: string;
    promoPlaceholder: string;
    applyBtn: string;
    promoSuccess: string;
    subtotal: string;
    promoDiscount: string;
    taxesFees: string;
    included: string;
    totalAmount: string;
    secureCheckout: string;
    freeShipping: string;
    freeShippingUnlocked: string;
    freeShippingMore: string;
    removeItem: string;
  };
  // Packages Page
  packagesPage: {
    tag: string;
    title: string;
    titleHighlight: string;
    subtitle: string;
    filterTitle: string;
    travelType: string;
    allTypes: string;
    destinationCountry: string;
    allCountries: string;
    maxPrice: string;
    resetFilters: string;
    perPerson: string;
    bookNow: string;
    daysNights: string;
    beds: string;
    bath: string;
    wifi: string;
    shuttle: string;
  };
  // Transport Page
  transportPage: {
    tag: string;
    title: string;
    titleHighlight: string;
    subtitle: string;
    filterTitle: string;
    vehicleClass: string;
    allClasses: string;
    bodyCategory: string;
    allCategories: string;
    resetFilters: string;
    seats: string;
    transmission: string;
    insured: string;
    dailyRate: string;
    perDay: string;
    rentVehicle: string;
    size: string;
  };
  // Shop Page
  shopPage: {
    tag: string;
    title: string;
    titleHighlight: string;
    subtitle: string;
    categoriesTitle: string;
    freeShippingTitle: string;
    freeShippingSub: string;
    warrantyTitle: string;
    warrantySub: string;
    returnsTitle: string;
    returnsSub: string;
    addToCart: string;
  };
  // About Page
  aboutPage: {
    tag: string;
    title: string;
    titleHighlight: string;
    subtitle: string;
    valuesTag: string;
    valuesTitle: string;
    valuesTitleHighlight: string;
    valuesSubtitle: string;
    teamTag: string;
    teamTitle: string;
    teamTitleHighlight: string;
    teamSubtitle: string;
  };
  // Blog Page
  blogPage: {
    tag: string;
    title: string;
    titleHighlight: string;
    subtitle: string;
    featuredTag: string;
    readFeatured: string;
    readStory: string;
    by: string;
  };
  // Modals & Account
  accountModal: {
    signInTitle: string;
    signInDesc: string;
    myBookingsTitle: string;
    noBookings: string;
    savedTripsTitle: string;
    noSavedTrips: string;
    close: string;
    confirm: string;
  };
  // Footer
  footer: {
    newsletterTitle: string;
    newsletterSubtitle: string;
    emailPlaceholder: string;
    subscribeBtn: string;
    destinationsCol: string;
    servicesCol: string;
    companyCol: string;
    brandDesc: string;
    aboutUs: string;
    travelBlog: string;
    careers: string;
    sustainability: string;
    contactSupport: string;
    luxuryPackages: string;
    rentCar: string;
    resortReservations: string;
    customItineraries: string;
    travelInsurance: string;
    privacyPolicy: string;
    termsOfService: string;
    cookieSettings: string;
    copyright: string;
  };
}

const en: Translations = {
  topbar: {
    currency: "Curr:",
    account: "Account",
    cart: "Cart",
    welcomeGuest: "Welcome Guest",
    signInHint: "Sign in to manage bookings",
    signIn: "Sign In / Register",
    myBookings: "My Bookings",
    savedTrips: "Saved Trips",
  },
  nav: {
    home: "Home",
    packages: "Packages",
    transport: "Transport",
    shop: "Shop",
    about: "About",
    blog: "Blog",
    exploreTrips: "Explore Trips",
  },
  hero: {
    badge: "Sustainable & Premium World Travel",
    headlinePart1: "Explore The World's Most ",
    headlineHighlight: "Breathtaking",
    headlinePart2: " Places",
    subtitle: "Tailored luxury vacation packages, eco-friendly stays, and unforgettable adventures crafted for curious wanderers.",
    locationLabel: "Location",
    locationPlaceholder: "Where to go?",
    dateLabel: "Date",
    guestsLabel: "Guests",
    guest1: "1 Guest",
    guests2: "2 Guests",
    guests4: "4+ Family",
    searchBtn: "Search Package",
    rating: "4.9/5 Rating",
    reviews: "(12k+ Reviews)",
    guaranteed: "100% Guaranteed",
    protection: "Protection",
    destinations: "500+ Destinations",
  },
  features: {
    sectionTag: "Why Choose Us",
    sectionTitle: "Travel With Confidence",
    sectionSubtitle: "We provide end-to-end travel solutions with unmatched quality and care.",
    card1Title: "Best Destinations",
    card1Desc: "Handpicked world-class destinations curated by travel experts.",
    card2Title: "Affordable Pricing",
    card2Desc: "Competitive rates with no hidden fees. Best price guaranteed.",
    card3Title: "24/7 Support",
    card3Desc: "Round-the-clock customer support wherever you travel.",
    learnMore: "Learn more",
  },
  offer: {
    sectionTag: "Special Offers",
    sectionTitle: "Exclusive Travel Packages",
    sectionSubtitle: "Limited-time deals on our most popular destinations.",
    fromText: "From",
    perPerson: "/person",
    bookNow: "Book Now",
    viewAll: "View All Packages",
  },
  aboutSection: {
    tag: "About Terravo",
    title: "We Make Travel Unforgettable",
    subtitle: "With over a decade of experience, we craft personalized journeys that create lifelong memories.",
    stat1Label: "Happy Travelers",
    stat2Label: "Destinations",
    stat3Label: "Years Experience",
    learnMore: "Learn More About Us",
  },
  blogSection: {
    tag: "Travel Blog",
    title: "Stories & Travel Tips",
    subtitle: "Get inspired by our travel stories, guides, and expert tips.",
    readMore: "Read More",
    viewAll: "View All Posts",
    minRead: "min read",
  },
  cart: {
    title: "Your Travel Cart",
    item: "item",
    items: "items",
    emptyTitle: "Your cart is empty",
    emptySubtitle: "Explore our packages or gear shop to add items.",
    browseBtn: "Browse Packages",
    promoPlaceholder: "Promo Code (e.g. TERRAVO10)",
    applyBtn: "Apply",
    promoSuccess: "10% Discount Applied!",
    subtotal: "Subtotal",
    promoDiscount: "Promo Discount (10%)",
    taxesFees: "Taxes & Fees",
    included: "Included",
    totalAmount: "Total Amount",
    secureCheckout: "Secure Checkout",
    freeShipping: "Free shipping on orders over $3,000!",
    freeShippingUnlocked: "🎉 Free shipping unlocked!",
    freeShippingMore: "Add ${amount} more for free shipping",
    removeItem: "Remove item",
  },
  packagesPage: {
    tag: "Handcrafted Itineraries",
    title: "Exclusive Travel ",
    titleHighlight: "Packages",
    subtitle: "Filter and discover all-inclusive vacation packages tailored for unforgettable memories.",
    filterTitle: "Filter Packages",
    travelType: "Travel Type",
    allTypes: "All Travel Types",
    destinationCountry: "Destination Country",
    allCountries: "All Countries",
    maxPrice: "Max Price",
    resetFilters: "Reset Filters",
    perPerson: "Per Person",
    bookNow: "Book Now",
    daysNights: "3 Days / 2 Nights",
    beds: "Beds",
    bath: "Bath",
    wifi: "Wi-Fi",
    shuttle: "Shuttle",
  },
  transportPage: {
    tag: "Seamless Mobility",
    title: "Vehicle & ",
    titleHighlight: "Car Rental",
    subtitle: "Rent premium cars, SUVs, and luxury microbuses with private drivers or self-drive options.",
    filterTitle: "Filter Vehicle",
    vehicleClass: "Vehicle Class",
    allClasses: "All Vehicle Classes",
    bodyCategory: "Body Category",
    allCategories: "All Categories",
    resetFilters: "Reset Filters",
    seats: "Seats",
    transmission: "Auto",
    insured: "Insured",
    dailyRate: "Daily Rate",
    perDay: "/day",
    rentVehicle: "Rent Vehicle",
    size: "Size",
  },
  shopPage: {
    tag: "Official Travel Store",
    title: "Gear Up For Your Next ",
    titleHighlight: "Adventure",
    subtitle: "Durable luggage, high-performance outdoor gear, and essential travel tech tested by global wanderers.",
    categoriesTitle: "Categories",
    freeShippingTitle: "Free Global Express Shipping",
    freeShippingSub: "On all orders over $99",
    warrantyTitle: "2-Year Global Warranty",
    warrantySub: "Quality guarantee on all gear",
    returnsTitle: "30-Day Easy Returns",
    returnsSub: "No questions asked return policy",
    addToCart: "Add To Cart",
  },
  aboutPage: {
    tag: "Our Story & Mission",
    title: "Redefining How The World ",
    titleHighlight: "Travels",
    subtitle: "Founded with a vision to connect travelers with extraordinary places while protecting natural habitats and enriching local heritage.",
    valuesTag: "What Drives Us",
    valuesTitle: "Our Core ",
    valuesTitleHighlight: "Values",
    valuesSubtitle: "Built on integrity, environmental responsibility, and passion for memorable journeys.",
    teamTag: "Meet The Experts",
    teamTitle: "Leadership ",
    teamTitleHighlight: "Team",
    teamSubtitle: "The passionate minds behind Terravo's world-class itineraries and sustainable travel.",
  },
  blogPage: {
    tag: "Travel Journal & Insights",
    title: "Stories From Around The ",
    titleHighlight: "World",
    subtitle: "Expert travel advice, destination spotlights, packing guides, and eco-travel tips from veteran explorers.",
    featuredTag: "Featured Story",
    readFeatured: "Read Featured Article",
    readStory: "Read Story",
    by: "By",
  },
  accountModal: {
    signInTitle: "Sign In to Terravo",
    signInDesc: "Access your personalized itineraries, booking vouchers, and member-only secret discounts.",
    myBookingsTitle: "My Bookings & Reservations",
    noBookings: "No active bookings found. Book your dream trip today!",
    savedTripsTitle: "Saved Trips & Wishlist",
    noSavedTrips: "Your wishlist is empty. Explore destinations and save favorites!",
    close: "Close",
    confirm: "Continue",
  },
  footer: {
    newsletterTitle: "Subscribe to Get Special Travel Deals!",
    newsletterSubtitle: "Join 50,000+ travelers and receive secret discounts, destination guides, and eco-travel updates.",
    emailPlaceholder: "Enter your email address",
    subscribeBtn: "Subscribe",
    destinationsCol: "Destinations",
    servicesCol: "Services",
    companyCol: "Company",
    brandDesc: "Discover breathtaking destinations worldwide with sustainable, tailored travel packages and 24/7 concierge support.",
    aboutUs: "About Us",
    travelBlog: "Travel Blog",
    careers: "Careers",
    sustainability: "Sustainability",
    contactSupport: "Contact Support",
    luxuryPackages: "Luxury Packages",
    rentCar: "Rent Car & Transport",
    resortReservations: "Resort Reservations",
    customItineraries: "Custom Itineraries",
    travelInsurance: "Travel Insurance",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
    cookieSettings: "Cookie Settings",
    copyright: "© {year} TERRAVO Inc. All rights reserved.",
  },
};

const es: Translations = {
  topbar: {
    currency: "Mon:",
    account: "Cuenta",
    cart: "Carrito",
    welcomeGuest: "Bienvenido Invitado",
    signInHint: "Inicia sesión para gestionar reservas",
    signIn: "Iniciar Sesión / Registrarse",
    myBookings: "Mis Reservas",
    savedTrips: "Viajes Guardados",
  },
  nav: {
    home: "Inicio",
    packages: "Paquetes",
    transport: "Transporte",
    shop: "Tienda",
    about: "Nosotros",
    blog: "Blog",
    exploreTrips: "Explorar Viajes",
  },
  hero: {
    badge: "Viajes Sostenibles y Premium por el Mundo",
    headlinePart1: "Explora los Lugares Más ",
    headlineHighlight: "Impresionantes",
    headlinePart2: " del Mundo",
    subtitle: "Paquetes vacacionales de lujo a medida, estancias ecológicas y aventuras inolvidables para viajeros curiosos.",
    locationLabel: "Ubicación",
    locationPlaceholder: "¿A dónde ir?",
    dateLabel: "Fecha",
    guestsLabel: "Huéspedes",
    guest1: "1 Huésped",
    guests2: "2 Huéspedes",
    guests4: "4+ Familia",
    searchBtn: "Buscar Paquete",
    rating: "4.9/5 Valoración",
    reviews: "(12k+ Reseñas)",
    guaranteed: "100% Garantizado",
    protection: "Protección",
    destinations: "500+ Destinos",
  },
  features: {
    sectionTag: "Por Qué Elegirnos",
    sectionTitle: "Viaja con Confianza",
    sectionSubtitle: "Ofrecemos soluciones de viaje completas con calidad y cuidado inigualables.",
    card1Title: "Mejores Destinos",
    card1Desc: "Destinos de primer nivel seleccionados por expertos en viajes.",
    card2Title: "Precios Accesibles",
    card2Desc: "Tarifas competitivas sin cargos ocultos. Mejor precio garantizado.",
    card3Title: "Soporte 24/7",
    card3Desc: "Atención al cliente las 24 horas, dondequiera que viajes.",
    learnMore: "Más información",
  },
  offer: {
    sectionTag: "Ofertas Especiales",
    sectionTitle: "Paquetes de Viaje Exclusivos",
    sectionSubtitle: "Ofertas por tiempo limitado en nuestros destinos más populares.",
    fromText: "Desde",
    perPerson: "/persona",
    bookNow: "Reservar Ahora",
    viewAll: "Ver Todos los Paquetes",
  },
  aboutSection: {
    tag: "Sobre Terravo",
    title: "Hacemos que los Viajes sean Inolvidables",
    subtitle: "Con más de una década de experiencia, creamos viajes personalizados que generan recuerdos para toda la vida.",
    stat1Label: "Viajeros Felices",
    stat2Label: "Destinos",
    stat3Label: "Años de Experiencia",
    learnMore: "Conócenos Más",
  },
  blogSection: {
    tag: "Blog de Viajes",
    title: "Historias y Consejos de Viaje",
    subtitle: "Inspírate con nuestras historias, guías y consejos de expertos.",
    readMore: "Leer Más",
    viewAll: "Ver Todas las Entradas",
    minRead: "min lectura",
  },
  cart: {
    title: "Tu Carrito de Viaje",
    item: "artículo",
    items: "artículos",
    emptyTitle: "Tu carrito está vacío",
    emptySubtitle: "Explora nuestros paquetes o tienda de equipos para agregar artículos.",
    browseBtn: "Explorar Paquetes",
    promoPlaceholder: "Código Promocional",
    applyBtn: "Aplicar",
    promoSuccess: "¡10% de Descuento Aplicado!",
    subtotal: "Subtotal",
    promoDiscount: "Descuento Promo (10%)",
    taxesFees: "Impuestos y Tasas",
    included: "Incluido",
    totalAmount: "Monto Total",
    secureCheckout: "Pago Seguro",
    freeShipping: "¡Envío gratis en pedidos superiores a $3,000!",
    freeShippingUnlocked: "🎉 ¡Envío gratis desbloqueado!",
    freeShippingMore: "Agrega ${amount} más para envío gratis",
    removeItem: "Eliminar artículo",
  },
  packagesPage: {
    tag: "Itinerarios Hechos a Mano",
    title: "Paquetes de Viaje ",
    titleHighlight: "Exclusivos",
    subtitle: "Filtra y descubre paquetes vacacionales todo incluido creados para recuerdos inolvidables.",
    filterTitle: "Filtrar Paquetes",
    travelType: "Tipo de Viaje",
    allTypes: "Todos los Tipos",
    destinationCountry: "País de Destino",
    allCountries: "Todos los Países",
    maxPrice: "Precio Máximo",
    resetFilters: "Reiniciar Filtros",
    perPerson: "Por Persona",
    bookNow: "Reservar Ahora",
    daysNights: "3 Días / 2 Noches",
    beds: "Camas",
    bath: "Baño",
    wifi: "Wi-Fi",
    shuttle: "Transporte",
  },
  transportPage: {
    tag: "Movilidad Continua",
    title: "Servicio de ",
    titleHighlight: "Alquiler de Vehículos",
    subtitle: "Alquila coches premium, SUVs y microbuses de lujo con chofer privado o conducción libre.",
    filterTitle: "Filtrar Vehículo",
    vehicleClass: "Clase de Vehículo",
    allClasses: "Todas las Clases",
    bodyCategory: "Categoría de Carrocería",
    allCategories: "Todas las Categorías",
    resetFilters: "Reiniciar Filtros",
    seats: "Asientos",
    transmission: "Automático",
    insured: "Asegurado",
    dailyRate: "Tarifa Diaria",
    perDay: "/día",
    rentVehicle: "Alquilar Vehículo",
    size: "Tamaño",
  },
  shopPage: {
    tag: "Tienda Oficial de Viajes",
    title: "Equípate Para Tu Próxima ",
    titleHighlight: "Aventura",
    subtitle: "Equipaje resistente, equipo exterior de alto rendimiento y tecnología de viaje probada por exploradores globales.",
    categoriesTitle: "Categorías",
    freeShippingTitle: "Envío Express Global Gratis",
    freeShippingSub: "En todos los pedidos superiores a $99",
    warrantyTitle: "Garantía Global de 2 Años",
    warrantySub: "Garantía de calidad en todo el equipo",
    returnsTitle: "Devoluciones Fáciles por 30 Días",
    returnsSub: "Política de devolución sin preguntas",
    addToCart: "Agregar Al Carrito",
  },
  aboutPage: {
    tag: "Nuestra Historia y Misión",
    title: "Redefiniendo Cómo El Mundo ",
    titleHighlight: "Viaja",
    subtitle: "Fundada con la visión de conectar a los viajeros con lugares extraordinarios protegiendo los hábitats naturales.",
    valuesTag: "Lo Que Nos Impulsa",
    valuesTitle: "Nuestros Valores ",
    valuesTitleHighlight: "Fundamentales",
    valuesSubtitle: "Construidos sobre la integridad, responsabilidad ambiental y pasión por viajes memorables.",
    teamTag: "Conoce a los Expertos",
    teamTitle: "Equipo de ",
    teamTitleHighlight: "Liderazgo",
    teamSubtitle: "Las mentes apasionadas detrás de los itinerarios de clase mundial de Terravo.",
  },
  blogPage: {
    tag: "Diario de Viajes",
    title: "Historias De Todo El ",
    titleHighlight: "Mundo",
    subtitle: "Consejos expertos de viaje, guías de equipaje y consejos de ecoturismo por exploradores veteranos.",
    featuredTag: "Historia Destacada",
    readFeatured: "Leer Artículo Destacado",
    readStory: "Leer Historia",
    by: "Por",
  },
  accountModal: {
    signInTitle: "Iniciar Sesión en Terravo",
    signInDesc: "Accede a tus itinerarios personalizados, cupones de reserva y descuentos secretos.",
    myBookingsTitle: "Mis Reservas y Viajes",
    noBookings: "No hay reservas activas. ¡Reserva el viaje de tus sueños hoy!",
    savedTripsTitle: "Viajes Guardados y Deseos",
    noSavedTrips: "Tu lista de deseos está vacía. ¡Explora destinos y guarda favoritos!",
    close: "Cerrar",
    confirm: "Continuar",
  },
  footer: {
    newsletterTitle: "¡Suscríbete para Ofertas Especiales de Viaje!",
    newsletterSubtitle: "Únete a más de 50,000 viajeros y recibe descuentos secretos, guías de destinos y actualizaciones de ecoturismo.",
    emailPlaceholder: "Introduce tu correo electrónico",
    subscribeBtn: "Suscribirse",
    destinationsCol: "Destinos",
    servicesCol: "Servicios",
    companyCol: "Empresa",
    brandDesc: "Descubre destinos impresionantes en todo el mundo con paquetes de viaje sostenibles y soporte de conserjería 24/7.",
    aboutUs: "Sobre Nosotros",
    travelBlog: "Blog de Viajes",
    careers: "Empleos",
    sustainability: "Sostenibilidad",
    contactSupport: "Soporte",
    luxuryPackages: "Paquetes de Lujo",
    rentCar: "Alquiler de Coches",
    resortReservations: "Reservas de Resort",
    customItineraries: "Itinerarios Personalizados",
    travelInsurance: "Seguro de Viaje",
    privacyPolicy: "Política de Privacidad",
    termsOfService: "Términos de Servicio",
    cookieSettings: "Configuración de Cookies",
    copyright: "© {year} TERRAVO Inc. Todos los derechos reservados.",
  },
};

const fr: Translations = {
  topbar: {
    currency: "Dev:",
    account: "Compte",
    cart: "Panier",
    welcomeGuest: "Bienvenue Invité",
    signInHint: "Connectez-vous pour gérer les réservations",
    signIn: "Connexion / Inscription",
    myBookings: "Mes Réservations",
    savedTrips: "Voyages Sauvegardés",
  },
  nav: {
    home: "Accueil",
    packages: "Forfaits",
    transport: "Transport",
    shop: "Boutique",
    about: "À Propos",
    blog: "Blog",
    exploreTrips: "Explorer les Voyages",
  },
  hero: {
    badge: "Voyages Durables et Premium dans le Monde",
    headlinePart1: "Explorez les Endroits les Plus ",
    headlineHighlight: "Époustouflants",
    headlinePart2: " du Monde",
    subtitle: "Forfaits vacances de luxe sur mesure, séjours écologiques et aventures inoubliables pour les voyageurs curieux.",
    locationLabel: "Lieu",
    locationPlaceholder: "Où aller ?",
    dateLabel: "Date",
    guestsLabel: "Voyageurs",
    guest1: "1 Voyageur",
    guests2: "2 Voyageurs",
    guests4: "4+ Famille",
    searchBtn: "Rechercher un Forfait",
    rating: "4.9/5 Évaluation",
    reviews: "(12k+ Avis)",
    guaranteed: "100% Garanti",
    protection: "Protection",
    destinations: "500+ Destinations",
  },
  features: {
    sectionTag: "Pourquoi Nous Choisir",
    sectionTitle: "Voyagez en Toute Confiance",
    sectionSubtitle: "Nous proposons des solutions de voyage complètes avec une qualité et un soin inégalés.",
    card1Title: "Meilleures Destinations",
    card1Desc: "Destinations de classe mondiale sélectionnées par des experts en voyages.",
    card2Title: "Prix Abordables",
    card2Desc: "Tarifs compétitifs sans frais cachés. Meilleur prix garanti.",
    card3Title: "Support 24/7",
    card3Desc: "Service client 24h/24 où que vous voyagiez.",
    learnMore: "En savoir plus",
  },
  offer: {
    sectionTag: "Offres Spéciales",
    sectionTitle: "Forfaits Voyage Exclusifs",
    sectionSubtitle: "Offres limitées sur nos destinations les plus populaires.",
    fromText: "À partir de",
    perPerson: "/personne",
    bookNow: "Réserver",
    viewAll: "Voir Tous les Forfaits",
  },
  aboutSection: {
    tag: "À Propos de Terravo",
    title: "Nous Rendons les Voyages Inoubliables",
    subtitle: "Avec plus d'une décennie d'expérience, nous créons des voyages personnalisés qui génèrent des souvenirs pour la vie.",
    stat1Label: "Voyageurs Satisfaits",
    stat2Label: "Destinations",
    stat3Label: "Années d'Expérience",
    learnMore: "En Savoir Plus",
  },
  blogSection: {
    tag: "Blog Voyage",
    title: "Histoires et Conseils de Voyage",
    subtitle: "Inspirez-vous de nos récits, guides et conseils d'experts.",
    readMore: "Lire la Suite",
    viewAll: "Voir Tous les Articles",
    minRead: "min de lecture",
  },
  cart: {
    title: "Votre Panier Voyage",
    item: "article",
    items: "articles",
    emptyTitle: "Votre panier est vide",
    emptySubtitle: "Explorez nos forfaits ou notre boutique pour ajouter des articles.",
    browseBtn: "Parcourir les Forfaits",
    promoPlaceholder: "Code Promotionnel",
    applyBtn: "Appliquer",
    promoSuccess: "10% de Réduction Appliquée !",
    subtotal: "Sous-total",
    promoDiscount: "Réduction Promo (10%)",
    taxesFees: "Taxes et Frais",
    included: "Inclus",
    totalAmount: "Montant Total",
    secureCheckout: "Paiement Sécurisé",
    freeShipping: "Livraison gratuite pour les commandes de plus de 3 000$ !",
    freeShippingUnlocked: "🎉 Livraison gratuite débloquée !",
    freeShippingMore: "Ajoutez ${amount} de plus pour la livraison gratuite",
    removeItem: "Supprimer l'article",
  },
  packagesPage: {
    tag: "Itinéraires Sur Mesure",
    title: "Forfaits Voyage ",
    titleHighlight: "Exclusifs",
    subtitle: "Filtrez et découvrez des forfaits tout compris conçus pour des souvenirs inoubliables.",
    filterTitle: "Filtrer les Forfaits",
    travelType: "Type de Voyage",
    allTypes: "Tous les Types",
    destinationCountry: "Pays de Destination",
    allCountries: "Tous les Pays",
    maxPrice: "Prix Maximum",
    resetFilters: "Réinitialiser",
    perPerson: "Par Personne",
    bookNow: "Réserver",
    daysNights: "3 Jours / 2 Nuits",
    beds: "Lits",
    bath: "Bain",
    wifi: "Wi-Fi",
    shuttle: "Navette",
  },
  transportPage: {
    tag: "Mobilité Fluide",
    title: "Location de ",
    titleHighlight: "Véhicules et Voitures",
    subtitle: "Louez des voitures haut de gamme, des SUV et des microbus de luxe avec chauffeur ou en liberté.",
    filterTitle: "Filtrer les Véhicules",
    vehicleClass: "Classe de Véhicule",
    allClasses: "Toutes les Classes",
    bodyCategory: "Catégorie de Carrosserie",
    allCategories: "Toutes les Catégories",
    resetFilters: "Réinitialiser",
    seats: "Places",
    transmission: "Automatique",
    insured: "Assuré",
    dailyRate: "Tarif Journalier",
    perDay: "/jour",
    rentVehicle: "Louer Véhicule",
    size: "Taille",
  },
  shopPage: {
    tag: "Boutique Officielle",
    title: "Équipez-vous Pour Votre ",
    titleHighlight: "Aventure",
    subtitle: "Bagages durables, équipement de plein air haute performance et technologie de voyage éprouvée.",
    categoriesTitle: "Catégories",
    freeShippingTitle: "Livraison Express Mondiale Gratuite",
    freeShippingSub: "Pour toute commande supérieure à 99$",
    warrantyTitle: "Garantie Mondiale de 2 Ans",
    warrantySub: "Garantie de qualité sur tout l'équipement",
    returnsTitle: "Retours Faciles 30 Jours",
    returnsSub: "Politique de retour sans justification",
    addToCart: "Ajouter au Panier",
  },
  aboutPage: {
    tag: "Notre Histoire & Mission",
    title: "Redéfinir la Façon Dont le Monde ",
    titleHighlight: "Voyage",
    subtitle: "Fondé avec la vision de connecter les voyageurs à des lieux extraordinaires tout en protégeant les habitats naturels.",
    valuesTag: "Ce Qui Nous Anime",
    valuesTitle: "Nos Valeurs ",
    valuesTitleHighlight: "Fondamentales",
    valuesSubtitle: "Bâti sur l'intégrité, la responsabilité environnementale et la passion des voyages mémorables.",
    teamTag: "Rencontrez les Experts",
    teamTitle: "Équipe de ",
    teamTitleHighlight: "Direction",
    teamSubtitle: "Les esprits passionnés derrière les itinéraires d'exception de Terravo.",
  },
  blogPage: {
    tag: "Journal de Voyage",
    title: "Récits Du Monde ",
    titleHighlight: "Entier",
    subtitle: "Conseils d'experts, guides d'emballage et astuces d'éco-voyage par des explorateurs chevronnés.",
    featuredTag: "Histoire Vedette",
    readFeatured: "Lire l'Article Vedette",
    readStory: "Lire l'Histoire",
    by: "Par",
  },
  accountModal: {
    signInTitle: "Connexion à Terravo",
    signInDesc: "Accédez à vos itinéraires personnalisés, vos bons de réservation et vos réductions secrètes.",
    myBookingsTitle: "Mes Réservations & Voyages",
    noBookings: "Aucune réservation active. Réservez votre voyage de rêve dès aujourd'hui !",
    savedTripsTitle: "Voyages Sauvegardés & Favoris",
    noSavedTrips: "Votre liste de favoris est vide. Explorez et enregistrez vos destinations !",
    close: "Fermer",
    confirm: "Continuer",
  },
  footer: {
    newsletterTitle: "Abonnez-vous pour des Offres de Voyage Spéciales !",
    newsletterSubtitle: "Rejoignez plus de 50 000 voyageurs et recevez des réductions secrètes, des guides et des mises à jour éco-voyage.",
    emailPlaceholder: "Entrez votre adresse e-mail",
    subscribeBtn: "S'abonner",
    destinationsCol: "Destinations",
    servicesCol: "Services",
    companyCol: "Entreprise",
    brandDesc: "Découvrez des destinations époustouflantes dans le monde entier avec des forfaits durables et un support conciergerie 24/7.",
    aboutUs: "À Propos",
    travelBlog: "Blog Voyage",
    careers: "Carrières",
    sustainability: "Durabilité",
    contactSupport: "Support",
    luxuryPackages: "Forfaits Luxe",
    rentCar: "Location de Voitures",
    resortReservations: "Réservations Resort",
    customItineraries: "Itinéraires Sur Mesure",
    travelInsurance: "Assurance Voyage",
    privacyPolicy: "Politique de Confidentialité",
    termsOfService: "Conditions d'Utilisation",
    cookieSettings: "Paramètres des Cookies",
    copyright: "© {year} TERRAVO Inc. Tous droits réservés.",
  },
};

const de: Translations = {
  topbar: {
    currency: "Währ:",
    account: "Konto",
    cart: "Warenkorb",
    welcomeGuest: "Willkommen Gast",
    signInHint: "Anmelden um Buchungen zu verwalten",
    signIn: "Anmelden / Registrieren",
    myBookings: "Meine Buchungen",
    savedTrips: "Gespeicherte Reisen",
  },
  nav: {
    home: "Startseite",
    packages: "Pakete",
    transport: "Transport",
    shop: "Shop",
    about: "Über Uns",
    blog: "Blog",
    exploreTrips: "Reisen Entdecken",
  },
  hero: {
    badge: "Nachhaltiges & Erstklassiges Weltreisen",
    headlinePart1: "Entdecken Sie die ",
    headlineHighlight: "Atemberaubendsten",
    headlinePart2: " Orte der Welt",
    subtitle: "Maßgeschneiderte Luxus-Urlaubspakete, umweltfreundliche Unterkünfte und unvergessliche Abenteuer für neugierige Reisende.",
    locationLabel: "Ort",
    locationPlaceholder: "Wohin reisen?",
    dateLabel: "Datum",
    guestsLabel: "Gäste",
    guest1: "1 Gast",
    guests2: "2 Gäste",
    guests4: "4+ Familie",
    searchBtn: "Paket Suchen",
    rating: "4.9/5 Bewertung",
    reviews: "(12k+ Bewertungen)",
    guaranteed: "100% Garantiert",
    protection: "Schutz",
    destinations: "500+ Reiseziele",
  },
  features: {
    sectionTag: "Warum Wir",
    sectionTitle: "Reisen Sie mit Zuversicht",
    sectionSubtitle: "Wir bieten umfassende Reiselösungen mit unübertroffener Qualität und Sorgfalt.",
    card1Title: "Beste Reiseziele",
    card1Desc: "Handverlesene Weltklasse-Reiseziele, kuratiert von Reiseexperten.",
    card2Title: "Erschwingliche Preise",
    card2Desc: "Wettbewerbsfähige Preise ohne versteckte Gebühren. Bestpreisgarantie.",
    card3Title: "24/7 Support",
    card3Desc: "Rund-um-die-Uhr Kundenservice, wohin auch immer Sie reisen.",
    learnMore: "Mehr erfahren",
  },
  offer: {
    sectionTag: "Sonderangebote",
    sectionTitle: "Exklusive Reisepakete",
    sectionSubtitle: "Zeitlich begrenzte Angebote für unsere beliebtesten Reiseziele.",
    fromText: "Ab",
    perPerson: "/Person",
    bookNow: "Jetzt Buchen",
    viewAll: "Alle Pakete Ansehen",
  },
  aboutSection: {
    tag: "Über Terravo",
    title: "Wir Machen Reisen Unvergesslich",
    subtitle: "Mit über einem Jahrzehnt Erfahrung gestalten wir personalisierte Reisen, die Erinnerungen fürs Leben schaffen.",
    stat1Label: "Zufriedene Reisende",
    stat2Label: "Reiseziele",
    stat3Label: "Jahre Erfahrung",
    learnMore: "Mehr Über Uns",
  },
  blogSection: {
    tag: "Reise-Blog",
    title: "Geschichten & Reisetipps",
    subtitle: "Lassen Sie sich von unseren Reisegeschichten, Guides und Expertentipps inspirieren.",
    readMore: "Weiterlesen",
    viewAll: "Alle Beiträge Ansehen",
    minRead: "Min. Lesezeit",
  },
  cart: {
    title: "Ihr Reise-Warenkorb",
    item: "Artikel",
    items: "Artikel",
    emptyTitle: "Ihr Warenkorb ist leer",
    emptySubtitle: "Erkunden Sie unsere Pakete oder den Shop, um Artikel hinzuzufügen.",
    browseBtn: "Pakete Durchsuchen",
    promoPlaceholder: "Gutscheincode",
    applyBtn: "Anwenden",
    promoSuccess: "10% Rabatt Angewendet!",
    subtotal: "Zwischensumme",
    promoDiscount: "Promo-Rabatt (10%)",
    taxesFees: "Steuern & Gebühren",
    included: "Inklusive",
    totalAmount: "Gesamtbetrag",
    secureCheckout: "Sichere Kasse",
    freeShipping: "Kostenloser Versand bei Bestellungen über 3.000$!",
    freeShippingUnlocked: "🎉 Kostenloser Versand freigeschaltet!",
    freeShippingMore: "Füge ${amount} hinzu für kostenlosen Versand",
    removeItem: "Artikel entfernen",
  },
  packagesPage: {
    tag: "Handgefertigte Reiserouten",
    title: "Exklusive Reise-",
    titleHighlight: "Pakete",
    subtitle: "Filtern und entdecken Sie All-inclusive-Urlaubspakete für unvergessliche Erinnerungen.",
    filterTitle: "Pakete Filtern",
    travelType: "Reiseart",
    allTypes: "Alle Reisearten",
    destinationCountry: "Zielland",
    allCountries: "Alle Länder",
    maxPrice: "Maximalpreis",
    resetFilters: "Filter Zurücksetzen",
    perPerson: "Pro Person",
    bookNow: "Jetzt Buchen",
    daysNights: "3 Tage / 2 Nächte",
    beds: "Betten",
    bath: "Bad",
    wifi: "WLAN",
    shuttle: "Transfer",
  },
  transportPage: {
    tag: "Nahtlose Mobilität",
    title: "Fahrzeug- & ",
    titleHighlight: "Mietwagenservice",
    subtitle: "Mieten Sie Premium-Autos, SUVs und Luxus-Microbusse mit Chauffeur oder zur Selbstfahrt.",
    filterTitle: "Fahrzeuge Filtern",
    vehicleClass: "Fahrzeugklasse",
    allClasses: "Alle Klassen",
    bodyCategory: "Karosseriekategorie",
    allCategories: "Alle Kategorien",
    resetFilters: "Filter Zurücksetzen",
    seats: "Sitze",
    transmission: "Automatik",
    insured: "Versichert",
    dailyRate: "Tagessatz",
    perDay: "/Tag",
    rentVehicle: "Fahrzeug Mieten",
    size: "Größe",
  },
  shopPage: {
    tag: "Offizieller Reise-Shop",
    title: "Rüsten Sie Sich Für Ihr Nächstes ",
    titleHighlight: "Abenteuer",
    subtitle: "Langlebiges Gepäck, Hochleistungs-Outdoor-Ausrüstung und Reise-Tech für weltweite Entdecker.",
    categoriesTitle: "Kategorien",
    freeShippingTitle: "Kostenloser Weltweiter Expressversand",
    freeShippingSub: "Bei allen Bestellungen über 99$",
    warrantyTitle: "2 Jahre Weltweite Garantie",
    warrantySub: "Qualitätsgarantie auf alle Ausrüstung",
    returnsTitle: "30 Tage Einfache Rückgabe",
    returnsSub: "Rückgaberecht ohne Rückfragen",
    addToCart: "In den Warenkorb",
  },
  aboutPage: {
    tag: "Unsere Geschichte & Mission",
    title: "Reisen Neu ",
    titleHighlight: "Definieren",
    subtitle: "Gegründet mit der Vision, Reisende mit außergewöhnlichen Orten zu verbinden und Naturräume zu schützen.",
    valuesTag: "Was Uns Antreibt",
    valuesTitle: "Unsere Grund-",
    valuesTitleHighlight: "Werte",
    valuesSubtitle: "Aufgebaut auf Integrität, Umweltverantwortung und Leidenschaft für unvergessliche Reisen.",
    teamTag: "Die Experten Kennenlernen",
    teamTitle: "Führungs-",
    teamTitleHighlight: "Team",
    teamSubtitle: "Die passionierten Köpfe hinter den Weltklasse-Reiserouten von Terravo.",
  },
  blogPage: {
    tag: "Reise-Journal",
    title: "Geschichten Aus Aller ",
    titleHighlight: "Welt",
    subtitle: "Experten-Reisetipps, Packanleitungen und Öko-Reiseempfehlungen von erfahrenen Entdeckern.",
    featuredTag: "Top-Geschichte",
    readFeatured: "Top-Artikel Lesen",
    readStory: "Geschichte Lesen",
    by: "Von",
  },
  accountModal: {
    signInTitle: "Bei Terravo Anmelden",
    signInDesc: "Greifen Sie auf Ihre personalisierten Reiserouten, Buchungsbelege und geheime Rabatte zu.",
    myBookingsTitle: "Meine Buchungen & Reservierungen",
    noBookings: "Keine aktiven Buchungen gefunden. Buchen Sie noch heute Ihre Traumreise!",
    savedTripsTitle: "Gespeicherte Reisen & Wunschliste",
    noSavedTrips: "Ihre Wunschliste ist leer. Entdecken Sie Reiseziele und speichern Sie Favoriten!",
    close: "Schließen",
    confirm: "Fortfahren",
  },
  footer: {
    newsletterTitle: "Abonnieren Sie für Spezielle Reiseangebote!",
    newsletterSubtitle: "Schließen Sie sich 50.000+ Reisenden an und erhalten Sie geheime Rabatte, Reiseführer und Öko-Reise-Updates.",
    emailPlaceholder: "Geben Sie Ihre E-Mail-Adresse ein",
    subscribeBtn: "Abonnieren",
    destinationsCol: "Reiseziele",
    servicesCol: "Dienstleistungen",
    companyCol: "Unternehmen",
    brandDesc: "Entdecken Sie atemberaubende Reiseziele weltweit mit nachhaltigen, maßgeschneiderten Reisepaketen und 24/7 Concierge-Support.",
    aboutUs: "Über Uns",
    travelBlog: "Reise-Blog",
    careers: "Karriere",
    sustainability: "Nachhaltigkeit",
    contactSupport: "Support",
    luxuryPackages: "Luxus-Pakete",
    rentCar: "Mietwagen & Transport",
    resortReservations: "Resort-Reservierungen",
    customItineraries: "Individuelle Reiserouten",
    travelInsurance: "Reiseversicherung",
    privacyPolicy: "Datenschutzerklärung",
    termsOfService: "Nutzungsbedingungen",
    cookieSettings: "Cookie-Einstellungen",
    copyright: "© {year} TERRAVO Inc. Alle Rechte vorbehalten.",
  },
};

export const translations: Record<string, Translations> = {
  EN: en,
  ES: es,
  FR: fr,
  DE: de,
};
