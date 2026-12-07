# CarpoolU – Backend (API REST + Socket.IO)

API REST de **Carpooling Universitario** (CarpoolU), proyecto final ITESO —
Equipo 3. Construida con Node.js, Express y MongoDB/Mongoose, con chat en
tiempo real vía Socket.IO.

## Requisitos
- Node.js 18+
- Una instancia de MongoDB (local o Atlas)

## Instalación y ejecución local

```bash
cd backend
npm install
cp .env.template .env
# edita .env con tu cadena de conexión y tus propios secretos
npm run seed    # limpia la base y crea usuarios, viajes, solicitudes, etc. de prueba
npm run dev     # levanta el servidor con nodemon en http://localhost:4000
```

En producción: `npm start`.

## Variables de entorno (`.env.template`)

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor Express (4000 en desarrollo). |
| `MONGODB_URI` | Cadena de conexión de MongoDB. |
| `JWT_SECRET` | Secreto para firmar los JWT. |
| `JWT_EXPIRES_IN` | Vigencia del JWT (`7d` por defecto). |
| `COOKIE_SECRET` | Secreto para firmar la cookie HttpOnly `cu_token`. |
| `CLIENT_ORIGIN` | Origen exacto permitido por CORS (URL del frontend). |
| `BCRYPT_SALT_ROUNDS` | Costo del hash de contraseñas (10 por defecto). |
| `NODE_ENV` | `development` o `production` (controla flags `secure`/`sameSite` de la cookie). |

**Nunca subas tu `.env` real** — solo `.env.template` va en el repositorio.

## Autenticación

El login/registro devuelve el JWT dentro de una cookie **HttpOnly, firmada**
(`cu_token`), nunca en el cuerpo de la respuesta ni en `localStorage`. El
frontend debe llamar a la API con `fetch(..., { credentials: "include" })`
para que el navegador envíe y reciba esa cookie. No existe un campo `role`
almacenado: la autorización se resuelve comparando el `userId` de la sesión
contra el dueño real del recurso (conductor de un viaje, dueño de una
solicitud, etc.).

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/register` | Alta de usuario (correo `@alumnos.iteso.mx`). |
| POST | `/api/auth/login` | Login, coloca la cookie `cu_token`. |
| POST | `/api/auth/logout` | Limpia la cookie de sesión. |
| GET/PUT | `/api/users/me` | Perfil propio. |
| GET | `/api/users/:id` | Perfil público de otro usuario. |
| GET | `/api/users/:id/ratings/summary` | Promedios de calificación. |
| POST | `/api/trips` | Publicar viaje (conductor). |
| GET | `/api/trips/search` | Buscar viajes (origen/destino/fecha/radio). |
| GET | `/api/trips/mine` | Mis viajes (`?role=driver|passenger&status=`). |
| GET | `/api/trips/history` | Historial de viajes completados. |
| GET/PUT | `/api/trips/:id` | Detalle / editar viaje. |
| PUT | `/api/trips/:id/status` | Cambiar estatus (`cancelled`/`completed`). |
| POST | `/api/requests` | Solicitar lugar en un viaje. |
| GET | `/api/requests/mine` | Mis solicitudes enviadas. |
| GET | `/api/requests?tripId=` | Solicitudes recibidas de un viaje (dueño). |
| PUT | `/api/requests/:id/status` | Aceptar/rechazar/cancelar solicitud. |
| POST | `/api/ratings` | Calificar a la contraparte de un viaje completado. |
| GET | `/api/ratings?ratedUserId=` | Calificaciones recibidas por un usuario. |
| GET | `/api/notifications/unread` | Notificaciones no leídas del usuario. |
| PUT | `/api/notifications/:id/read` | Marcar una notificación como leída. |
| GET | `/api/messages?requestId=` | Historial de chat de una solicitud aceptada. |

Namespace de Socket.IO: `/chat` (eventos `join`, `message`, `typing`),
autenticado con la misma cookie firmada que la API REST.

## Reglas de negocio implementadas
- Asientos: al aceptar una solicitud se encadenan **dos actualizaciones
  atómicas** (`findOneAndUpdate`): primero la propia solicitud, condicionada
  a que siga `pending` (evita que la misma solicitud se acepte dos veces por
  doble clic o dos pestañas), y luego el viaje, condicionada a `$expr` sobre
  `seatsTaken`/`seatsTotal` (evita que dos solicitudes distintas sobrevendan
  los últimos asientos). Si el segundo paso falla, la solicitud se revierte a
  `pending`.
- No se puede tener dos solicitudes activas (`pending`/`accepted`) del mismo
  pasajero para el mismo viaje (índice único parcial, no un índice único
  simple — una solicitud rechazada o cancelada sí permite volver a solicitar).
- No se puede calificar dos veces al mismo usuario por el mismo viaje
  (índice único).
- El chat de una solicitud se cierra (solo lectura) 24 horas después de que
  el viaje se marca como `completed`. Si el conductor **cancela** el viaje,
  las solicitudes aceptadas de ese viaje pasan a `cancelled` de inmediato, lo
  que cierra su chat sin esperar ninguna ventana de tiempo.
- `PUT /api/requests/:id/status` separa explícitamente quién puede mover cada
  estatus: el conductor solo puede pasar una solicitud `pending` a
  `accepted`/`rejected`; el pasajero (autor) solo puede cancelar su propia
  solicitud mientras siga `pending`. Nunca se permite regresar de `accepted`
  a `pending`, ni que el pasajero cancele una solicitud ya aceptada.
- Búsqueda de viajes por radio geográfico: el modelo guarda `origin`/
  `destination` como `{ label, lat, lng }` embebidos (no GeoJSON). La
  búsqueda filtra por coincidencia de texto en `origin.label`/
  `destination.label` y, si el cliente manda `lat`, `lng` y `radius`, aplica
  además un filtro de distancia (fórmula de Haversine) sobre el resultado ya
  obtenido. Es una simplificación deliberada: para un radio geográfico real
  a nivel de base de datos haría falta migrar a un campo `GeoJSON` con índice
  `2dsphere` y `$geoWithin`/`$near`, lo cual queda fuera de esta entrega.

## Seed de datos de prueba

`npm run seed` crea 6 usuarios con la contraseña `Carpool2026`, viajes,
solicitudes, mensajes, calificaciones y notificaciones de ejemplo. Los
correos quedan impresos en consola al terminar.

## Verificación sin base de datos en vivo

Por restricciones de red del entorno de desarrollo no fue posible descargar
el binario de `mongodb-memory-server` para pruebas de integración
automatizadas. El código se validó con `node --check` (sintaxis) en cada
archivo y con un script de "require chain" que carga todas las rutas,
middlewares y el namespace de Socket.IO a través de una app real de
Express/Socket.IO sin conexión a base de datos. Se recomienda complementar
con pruebas manuales (Postman/Thunder Client) contra una base de datos real
antes de la entrega final.
