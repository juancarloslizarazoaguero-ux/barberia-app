/* =====================================================================
   PLANTILLA BASE DEL PROYECTO
   Configuración inicial. Los cambios hechos desde el panel Admin se
   guardan en el navegador y tienen prioridad sobre este archivo.
   Para entregar a un cliente, edita este archivo o usa el panel.
   ===================================================================== */
window.BARBERIA_CONFIG = {
  /* --- Datos del negocio --- */
  negocio: "Nombre de la Barbería",
  eslogan: "Corte, barba y cuidado con experiencia",
  telefono: "300 000 0000",
  whatsapp: "573000000000", // código país + número, sin espacios ni "+"
  ciudad: "Ciudad, Departamento",
  direccion: "Dirección del local",
  horario: "Lunes a sábado · 8:00 a.m. – 8:00 p.m.",
  claveAdmin: "cambiar-clave",
  diasCerrados: [0], // 0 = domingo, 1 = lunes, ... 6 = sábado
  mensajeWhatsApp: "Hola {negocio}, quisiera información sobre sus servicios.",

  /* --- Colores del tema (hex) --- */
  colores: {
    principal: "#c93b2b",
    acento: "#d4a017",
    oscuro: "#171412"
  },

  /* --- Equipo (el primer barbero "Cualquiera" se agrega solo) --- */
  barberos: [
    { id: "juan", nombre: "Juan", especialidad: "Cortes clásicos y fade", iniciales: "JA" },
    { id: "carlos", nombre: "Carlos", especialidad: "Barba, afeitado y diseño", iniciales: "CA" },
    { id: "andres", nombre: "Andrés", especialidad: "Cortes infantiles y estilos modernos", iniciales: "AN" }
  ],

  /* --- Catálogo de servicios --- */
  servicios: [
    {
      id: "corte",
      nombre: "Corte de cabello",
      categoria: "Cabello",
      precio: 18000,
      duracion: 30,
      descripcion: "Corte clásico o moderno con acabado a navaja y lavado."
    },
    {
      id: "barba",
      nombre: "Arreglo de barba",
      categoria: "Barba",
      precio: 12000,
      duracion: 20,
      descripcion: "Perfilado, afeitado y cuidado con toalla caliente."
    },
    {
      id: "combo",
      nombre: "Combo corte + barba",
      categoria: "Combos",
      precio: 26000,
      duracion: 45,
      descripcion: "Corte de cabello y arreglo de barba en un solo servicio."
    },
    {
      id: "infantil",
      nombre: "Corte infantil",
      categoria: "Cabello",
      precio: 15000,
      duracion: 25,
      descripcion: "Corte para niños con paciencia y buen ambiente."
    },
    {
      id: "cejas",
      nombre: "Depilación de cejas",
      categoria: "Extras",
      precio: 6000,
      duracion: 10,
      descripcion: "Perfilado de cejas con cera o navaja."
    },
    {
      id: "completo",
      nombre: "Servicio completo",
      categoria: "Combos",
      precio: 35000,
      duracion: 60,
      descripcion: "Corte, barba, cejas, lavado y masaje capilar."
    }
  ],

  /* --- Horarios disponibles (formato 24 h) --- */
  horas: [
    "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
    "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"
  ],

  /* --- Galería (sin imágenes externas, funciona sin internet) --- */
  galeria: [
    { titulo: "Corte fade", descripcion: "Acabado limpio y degradado", emoji: "✂️", tono: "#3b2a22" },
    { titulo: "Barba con toalla caliente", descripcion: "Perfilado y cuidado", emoji: "🪒", tono: "#2b2420" },
    { titulo: "Combo completo", descripcion: "Corte + barba + cejas", emoji: "💈", tono: "#38231f" },
    { titulo: "Ambiente y atención", descripcion: "Tu espacio de confianza", emoji: "🪑", tono: "#2d2a22" }
  ],

  /* --- Reseñas de ejemplo --- */
  resenas: [
    { nombre: "Cliente frecuente", texto: "Excelente atención y puntualidad. El corte quedó justo como lo pedí.", estrellas: 5 },
    { nombre: "Cliente frecuente", texto: "Muy buen ambiente, precios justos y el arreglo de barba impecable.", estrellas: 5 },
    { nombre: "Cliente frecuente", texto: "Agendar por WhatsApp fue rapidísimo. Recomendado.", estrellas: 4 }
  ]
};
