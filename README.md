# Aplicación completa para barbería (proyecto base)

Sistema web local para una barbería: catálogo con categorías, equipo, galería, reseñas, agenda de citas con disponibilidad real, confirmación por WhatsApp, consulta/cancelación/reagenda por teléfono y panel de administración con citas, estadísticas y **editor de configuración sin tocar código**.

## Cómo usarla
1. Abre `index.html` en cualquier navegador (doble clic).
2. No requiere servidor ni base de datos. Solo se necesita internet para abrir WhatsApp.

## Archivos
| Archivo | Función |
|---|---|
| `config.js` | Plantilla inicial: datos, colores, barberos, servicios, horarios, galería y reseñas |
| `index.html` | Estructura de la página y del panel Admin |
| `styles.css` | Diseño adaptable a celular |
| `app.js` | Toda la lógica: disponibilidad, citas, WhatsApp, consulta, admin y configuración |

## Funciones incluidas
**Para el cliente**
- Servicios con categorías, precios y duración; botón «Elegir» lleva al formulario.
- Equipo con especialidad y botón para agendar con un barbero específico.
- Galería, reseñas, ubicación, horario y WhatsApp flotante.
- Formulario de cita con horarios ocupados, pasados o de días cerrados deshabilitados.
- Mensaje de confirmación listo para enviar por WhatsApp.
- Consulta de citas por teléfono: cancelar o reagendar (libera el horario).

**Panel Admin** (botón **Admin**, clave por defecto `cambiar-clave`)
- **Citas**: buscar, filtrar por fecha/estado, cambiar estado (pendiente, confirmada, completada, cancelada), eliminar, exportar CSV, respaldo/importación JSON, cargar datos de ejemplo y borrar todas.
- **Estadísticas**: citas activas, citas hoy, completadas, ingresos completados y barras por servicio y barbero.
- **Configuración**: editar nombre, WhatsApp, dirección, horario, clave, colores del tema?, servicios, barberos, horas y días cerrados. Guarda en el navegador y actualiza la página al instante, sin modificar `config.js`.

> Los cambios del panel se guardan en `localStorage` y tienen prioridad sobre `config.js`. El botón **Restablecer plantilla** vuelve a `config.js`.

## Para entregarla a un cliente
1. Abre el panel **Admin → Configuración** y reemplaza los datos de ejemplo, o edita `config.js`.
2. Cambia `claveAdmin`.
3. Prueba una cita y revisa el mensaje de WhatsApp.

## Alcance local (importante)
Las citas y la configuración se guardan en el navegador **del equipo donde se abran**:
- Si el cliente abre la web en otro celular, verá la configuración de `config.js`, no los cambios hechos en otro navegador.
- Las citas de los usuarios no son visibles para el administrador en otro dispositivo.

Esto lo hace ideal como **proyecto/demo** y para un solo equipo. Para alquilarlo con acceso remoto, soporte y configuración centralizada, el siguiente paso es conectar una base de datos en la nube (Supabase) y publicar en Vercel con dominio propio.
