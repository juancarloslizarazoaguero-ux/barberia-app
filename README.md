# Aplicación local para barbería

Sistema web pequeño para una barbería: catálogo de servicios, agenda de citas, confirmación por WhatsApp, consulta de citas por teléfono y panel de administración.

## Cómo usarla
1. Abre `index.html` en cualquier navegador (doble clic).
2. No requiere internet para funcionar (sí para abrir WhatsApp al confirmar).

## Estructura
| Archivo | Función |
|---|---|
| `config.js` | **Configuración del cliente**: nombre, WhatsApp, servicios, precios, barberos, horarios y clave de admin |
| `index.html` | Estructura de la página |
| `styles.css` | Diseño adaptable a celular |
| `app.js` | Lógica de citas, disponibilidad, WhatsApp, consulta y panel admin |

## Personalizar para un cliente
Edita **solo `config.js`**:
- `negocio`, `eslogan`, `telefono`, `whatsapp` (código país + número sin "+"), `ciudad`, `direccion`, `horario`
- `claveAdmin`: clave del panel (botón **Admin**)
- `barberos`: lista de nombres (el primero debe ser `"Cualquiera"`)
- `servicios`: id, nombre, precio en COP, duración y descripción
- `horas`: horarios disponibles en formato 24 h

## Panel de administración
- Clic en **Admin** → ingresa `claveAdmin`.
- Ver todas las citas o filtrar por fecha, eliminar citas, exportar a CSV y borrar todas.

## Alcance local (importante)
Las citas se guardan en `localStorage` **del navegador donde se usan**. Esto significa:
- Si la abres en otro equipo o celular, **no verás las mismas citas**.
- Es ideal para probar, usar en un solo dispositivo de la barbería o entregar como demo al cliente.

Para un alquiler con acceso remoto tuyo y soporte por WhatsApp, el siguiente paso es conectar una base de datos en la nube (Supabase/Firebase) y publicar en Vercel con dominio propio.
