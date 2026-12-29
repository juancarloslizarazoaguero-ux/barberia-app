/* =====================================================================
   PLANTILLA BASE DEL PROYECTO (datos de ejemplo inventados para Bogotá)
   Configuración inicial. Los cambios hechos desde el panel Admin se
   guardan en el navegador y tienen prioridad sobre este archivo.
   Para entregar a un cliente, edita este archivo o usa el panel.
   ===================================================================== */
window.BARBERIA_CONFIG = {
  /* --- Datos del negocio --- */
  negocio: "Barbería Don G",
  eslogan: "Corte, barba y buen ambiente en Bogotá",
  telefono: "310 456 7890",
  whatsapp: "573104567890", // código país + número, sin espacios ni "+"
  ciudad: "Bogotá, Colombia",
  direccion: "Cra. 7 # 71-21, Chapinero",
  horario: "Lunes a sábado · 9:00 a.m. – 8:00 p.m.",
  claveAdmin: "dong2026",
  diasCerrados: [0], // 0 = domingo, 1 = lunes, ... 6 = sábado
  mensajeWhatsApp: "Hola {negocio}, quisiera información sobre sus servicios.",

  /* --- Colores del tema (hex) --- */
  colores: {
    principal: "#b8342a",
    acento: "#d9a536",
    oscuro: "#161311"
  },

  /* --- Equipo (el primer barbero "Cualquiera" se agrega solo) --- */
  barberos: [
    { id: "gabriel", nombre: "Gabriel", especialidad: "Fade, cortes clásicos y acabado a navaja", iniciales: "GA" },
    { id: "diego", nombre: "Diego", especialidad: "Barba, toalla caliente y diseño", iniciales: "DI" },
    { id: "santiago", nombre: "Santiago", especialidad: "Cortes infantiles y estilos modernos", iniciales: "SA" },
    { id: "felipe", nombre: "Felipe", especialidad: "Corte ejecutivo y perfilado", iniciales: "FE" }
  ],

  /* --- Catálogo de servicios --- */
  servicios: [
    {
      id: "corte",
      nombre: "Corte de cabello",
      categoria: "Cabello",
      precio: 22000,
      duracion: 30,
      descripcion: "Corte clásico o moderno con acabado a navaja y lavado."
    },
    {
      id: "barba",
      nombre: "Arreglo de barba",
      categoria: "Barba",
      precio: 15000,
      duracion: 20,
      descripcion: "Perfilado, afeitado y cuidado con toalla caliente."
    },
    {
      id: "combo",
      nombre: "Combo corte + barba",
      categoria: "Combos",
      precio: 32000,
      duracion: 45,
      descripcion: "Corte de cabello y arreglo de barba en un solo servicio."
    },
    {
      id: "infantil",
      nombre: "Corte infantil",
      categoria: "Cabello",
      precio: 18000,
      duracion: 25,
      descripcion: "Corte para niños con paciencia y buen ambiente."
    },
    {
      id: "cejas",
      nombre: "Perfilado de cejas",
      categoria: "Extras",
      precio: 8000,
      duracion: 10,
      descripcion: "Perfilado con cera o navaja, con acabado limpio."
    },
    {
      id: "completo",
      nombre: "Servicio completo",
      categoria: "Combos",
      precio: 45000,
      duracion: 60,
      descripcion: "Corte, barba, cejas, lavado y masaje capilar."
    },
    {
      id: "afeitado",
      nombre: "Afeitado con toalla caliente",
      categoria: "Barba",
      precio: 18000,
      duracion: 25,
      descripcion: "Afeitado clásico con vapor, espuma y bálsamo."
    },
    {
      id: "lavado",
      nombre: "Lavado y masaje capilar",
      categoria: "Extras",
      precio: 12000,
      duracion: 15,
      descripcion: "Lavado con productos premium y masaje relajante."
    }
  ],

  /* --- Horarios disponibles (formato 24 h) --- */
  horas: [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
    "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
    "18:00", "18:30", "19:00", "19:30"
  ],

  /* --- Galería (sin imágenes externas, funciona sin internet) --- */
  galeria: [
    { titulo: "Fade limpio", descripcion: "Degradado y acabado a navaja", emoji: "✂️", tono: "#3b2a22" },
    { titulo: "Barba con toalla caliente", descripcion: "Perfilado y cuidado clásico", emoji: "🪒", tono: "#2b2420" },
    { titulo: "Combo del día", descripcion: "Corte + barba + cejas", emoji: "💈", tono: "#38231f" },
    { titulo: "Nuestro espacio", descripcion: "Chapinero, Bogotá", emoji: "🪑", tono: "#2d2a22" }
  ],

  /* --- Reseñas de ejemplo --- */
  resenas: [
    { nombre: "Andrés M.", texto: "Excelente atención y puntualidad. El fade quedó justo como lo pedí y el ambiente es muy bueno.", estrellas: 5 },
    { nombre: "Felipe T.", texto: "El arreglo de barba con toalla caliente es de otro nivel. Precios justos para Chapinero.", estrellas: 5 },
    { nombre: "Sebastián P.", texto: "Agendé por WhatsApp en un minuto y me atendieron a la hora exacta. Recomendado.", estrellas: 5 }
  ]
};
