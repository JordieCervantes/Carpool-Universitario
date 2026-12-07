# CarpoolU – Frontend

Frontend de **Carpooling Universitario** (CarpoolU), proyecto final ITESO —
Equipo 3. HTML + Bootstrap 5 + JavaScript "vanilla", conectado al backend
real (API REST + Socket.IO) mediante `fetch` con `credentials: "include"`
(la sesión vive en una cookie HttpOnly, nunca en `localStorage`).

## Cómo ejecutarlo en local

1. Levanta primero el backend (ver `../backend/README.md`) en
   `http://localhost:4000`.
2. Sirve esta carpeta con cualquier servidor estático (no abras los `.html`
   con doble clic: el navegador necesita un origen `http://` para que las
   cookies funcionen). Por ejemplo:
   ```bash
   cd frontend
   npx serve -l 5500 .
   # o la extensión "Live Server" de VS Code
   ```
3. Abre `http://127.0.0.1:5500/login.html`.
4. Si el backend corre en otra URL, ajusta `window.CU_API_BASE` (ver
   `assets/js/api.js`) o define `window.CU_API_BASE` antes de cargar ese
   script.
5. Inicia sesión con cualquiera de los correos sembrados por
   `npm run seed` (ver el backend), contraseña `Carpool2026`.

## Estructura
```
frontend/
├── assets/
│   ├── css/style.css      # estilos compartidos (tema, componentes)
│   └── js/
│       ├── api.js         # cliente fetch de la API real + helpers (spinner, toasts, navbar)
│       └── app.js         # navbar/bottom-nav dinámicos, notificaciones
├── login.html                     # Login / Registro (tabs)
├── index.html                      # Home / Dashboard
├── perfil.html                      # Perfil propio (editable)
├── perfil-publico.html               # Perfil público de otro usuario + comentarios
├── publicar-viaje.html                # Publicar / editar viaje (conductor)
├── mis-viajes.html                     # Mis viajes publicados (conductor)
├── buscar-viaje.html                    # Buscar viaje (pasajero)
├── detalle-viaje.html                    # Detalle de viaje + solicitar lugar
├── solicitudes-recibidas.html             # Gestión de solicitudes (conductor)
├── mis-solicitudes.html                    # Mis solicitudes enviadas (pasajero)
├── chat.html                                # Chat conductor–pasajero (Socket.IO)
├── calificar.html                            # Calificar viaje (1-5 estrellas)
├── historial.html                             # Historial de viajes
└── README.md
```

## Conexión al backend
Todas las vistas protegidas llaman a `cuInitPage()` al cargar: obtiene el
usuario autenticado (`GET /api/users/me`) y redirige a `login.html` si no
hay sesión activa (equivalente a un 401). Las acciones de escritura usan
`cuWithSpinner()` para mostrar un spinner real mientras la petición está en
vuelo, y `cuApplyFieldErrors()` para mapear los errores de validación del
backend (`express-validator`) a los campos del formulario.

El chat (`chat.html`) usa el cliente de Socket.IO contra el namespace
`/chat` del backend, autenticado con la misma cookie de sesión.

## Validaciones en el cliente (espejo de las del backend)
- Login/Registro: dominio institucional obligatorio, contraseña mínima de 8 caracteres.
- Publicar viaje: fecha/hora futura, asientos entre 1 y 6, origen/destino no vacíos, precio válido.
- Solicitar lugar: asientos solicitados no mayores a los disponibles.
- Calificación: mínimo 1 estrella antes de enviar.

Toda regla de negocio real (sobreventa de asientos, solicitudes duplicadas,
cierre del chat 24h después de completar el viaje, etc.) se revalida y hace
cumplir en el backend; las validaciones del cliente son solo para una mejor
experiencia de usuario.

## Responsive
Construido con Bootstrap 5. Barra de navegación superior en escritorio y
barra inferior tipo app en pantallas < 768px.

## Distribución del trabajo (UI)

Esta es la asignación real registrada en el "Reporte del prototipo" (entrega
de interfaces, 27-oct-2026), no la división teórica por dominio del
documento de requerimientos de front-end. Tres vistas quedaron marcadas como
**no completadas** en esa entrega (`login.html`, `publicar-viaje.html`,
`detalle-viaje.html`, las tres de Pedro); en esta entrega full-stack las tres
ya están terminadas y conectadas a la API real.

| Vista | Archivo | Asignado a | ¿Completado en la entrega de UI? |
|---|---|---|---|
| Login / Registro | login.html | Pedro | No → completado en esta entrega |
| Gestión de solicitudes recibidas | solicitudes-recibidas.html | Hugo | Sí |
| Publicar viaje | publicar-viaje.html | Pedro | No → completado en esta entrega |
| Perfil de usuario | perfil.html | Jordie | Sí |
| Perfil público | perfil-publico.html | Jordie | Sí |
| Mis viajes publicados | mis-viajes.html | Hugo | Sí |
| Mis solicitudes | mis-solicitudes.html | Pedro | Sí |
| Home / Dashboard | index.html | Hugo | Sí |
| Historial de viajes | historial.html | Jordie | Sí |
| Detalle de viaje y solicitud | detalle-viaje.html | Pedro | No → completado en esta entrega |
| Chat conductor–pasajero | chat.html | Hugo | Sí |
| Calificar viaje | calificar.html | Jordie | Sí |
| Buscar viaje (matching) | buscar-viaje.html | Pedro | Sí |

> El % de participación real de cada integrante en esta etapa full-stack
> (back-end + conexión del front-end a la API) debe completarse en la
> sección "Distribución de Actividades" del Reporte Final.
