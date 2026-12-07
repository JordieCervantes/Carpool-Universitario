# CarpoolU — Carpooling Universitario (ITESO, Equipo 3)

Proyecto full-stack de la materia de ITESO, entrega final. Aplicación web
para que estudiantes compartan viajes en auto hacia/desde el campus:
publicar viajes, buscar y solicitar lugar, chat en tiempo real entre
conductor y pasajero, calificaciones y notificaciones.

## Estructura del repositorio

```
carpoolu-fullstack/
├── backend/   # API REST (Express) + MongoDB/Mongoose + Socket.IO
└── frontend/  # HTML + Bootstrap 5 + JS, consumiendo la API del backend
```

Cada carpeta tiene su propio `README.md` con instrucciones detalladas de
instalación y ejecución.

## Arranque rápido en local

```bash
# 1) Backend
cd backend
npm install
cp .env.template .env        # completa tus propios valores
npm run seed                 # crea usuarios/viajes/solicitudes de prueba
npm run dev                  # http://localhost:4000

# 2) Frontend (en otra terminal)
cd frontend
npx serve -l 5500 .          # http://127.0.0.1:5500
```

Abre `http://127.0.0.1:5500/login.html` e inicia sesión con cualquiera de
los correos que imprime `npm run seed` (contraseña `Carpool2026`).

## Despliegue (Render)

> **Pendiente de completar por el equipo antes de la entrega final.**
> Este repositorio está listo para desplegarse (backend como *Web Service*
> de Node y frontend como *Static Site*, o ambos en el mismo servicio
> configurando Express para servir los archivos estáticos), pero el
> despliegue real en Render, la URL pública, el repositorio Git y las
> credenciales de prueba verificadas en producción deben generarse y
> documentarse en el Reporte Final — no se fabricaron aquí para evitar
> entregar datos falsos o no verificados.

Variables de entorno a configurar en Render para el backend: las mismas de
`backend/.env.template` (ajustando `CLIENT_ORIGIN` a la URL pública del
frontend y `NODE_ENV=production`).

## Equipo (Equipo 3, ITESO)
- Jordie Jeoshua Cervantes Jaramillo
- Hugo López Campos
- Pedro Jesús Rodríguez Quezada

> Completa esta sección y la tabla de distribución de actividades de cada
> `README.md` con los nombres reales y el % de participación de cada
> integrante para el Reporte Final.
