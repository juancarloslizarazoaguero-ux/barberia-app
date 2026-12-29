/* =====================================================================
   CONFIGURACIÓN DEL CLIENTE
   Para alquilar el sistema a otra barbería, cambia solo este archivo.
   ===================================================================== */
window.BARBERIA_CONFIG = {
  // ↓↓↓ REEMPLAZA ESTOS DATOS CON LOS DEL CLIENTE ↓↓↓
  negocio: "Nombre de la Barbería",
  eslogan: "Eslogan de la barbería",
  telefono: "300 000 0000",
  whatsapp: "573000000000", // código país + número, sin espacios ni "+"
  ciudad: "Ciudad, Departamento",
  direccion: "Dirección del local",
  horario: "Lunes a sábado · 8:00 a.m. – 8:00 p.m.",
  claveAdmin: "cambiar-clave", // clave para entrar al panel Admin

  barberos: ["Cualquiera", "Juan", "Carlos"],

  servicios: [
    {
      id: "corte",
      nombre: "Corte de cabello",
      precio: 18000,
      duracion: 30,
      descripcion: "Corte clásico o moderno con acabado a navaja."
    },
    {
      id: "barba",
      nombre: "Arreglo de barba",
      precio: 12000,
      duracion: 20,
      descripcion: "Perfilado, afeitado y cuidado con toalla caliente."
    },
    {
      id: "combo",
      nombre: "Combo corte + barba",
      precio: 26000,
      duracion: 45,
      descripcion: "Corte de cabello y arreglo de barba en un solo servicio."
    },
    {
      id: "infantil",
      nombre: "Corte infantil",
      precio: 15000,
      duracion: 25,
      descripcion: "Corte para niños con paciencia y buen ambiente."
    },
    {
      id: "cejas",
      nombre: "Depilación de cejas",
      precio: 6000,
      duracion: 10,
      descripcion: "Perfilado de cejas con cera o navaja."
    },
    {
      id: "completo",
      nombre: "Servicio completo",
      precio: 35000,
      duracion: 60,
      descripcion: "Corte, barba, cejas, lavado y masaje capilar."
    }
  ],

  /* Horarios disponibles para agendar */
  horas: [
    "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
    "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"
  ]
};
