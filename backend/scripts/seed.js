// Script de datos iniciales (seed). Uso: npm run seed
// Borra las colecciones de la app y las vuelve a poblar con datos de
// ejemplo consistentes con el prototipo de Front-End del equipo.
require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("../src/config/db");
const User = require("../src/models/User");
const Trip = require("../src/models/Trip");
const Request = require("../src/models/Request");
const Message = require("../src/models/Message");
const Rating = require("../src/models/Rating");
const Notification = require("../src/models/Notification");

const SEED_PASSWORD = "Carpool2026"; // Contraseña genérica solo para pruebas locales

async function run() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Trip.deleteMany({}),
    Request.deleteMany({}),
    Message.deleteMany({}),
    Rating.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);

  const [ana, luis, regina, diego, mariana, hugo] = await User.create([
    { nombre: "Ana López", email: "ana.lopez@alumnos.iteso.mx", passwordHash, carrera: "Ingeniería en Sistemas Computacionales", telefono: "3312345678", foto: "https://i.pravatar.cc/150?img=47", descripcion: "Salgo de Zapopan Centro todos los días a las 7:00 am." },
    { nombre: "Luis Mariscal", email: "luis.mariscal@alumnos.iteso.mx", passwordHash, carrera: "Ingeniería Industrial", telefono: "3399887766", foto: "https://i.pravatar.cc/150?img=12", descripcion: "Conductor frecuente ruta Tlaquepaque - Campus." },
    { nombre: "Regina Torres", email: "regina.torres@alumnos.iteso.mx", passwordHash, carrera: "Diseño Interactivo", telefono: "3322114455", foto: "https://i.pravatar.cc/150?img=32", descripcion: "Viajo desde Tonalá, puntual siempre." },
    { nombre: "Diego Fernández", email: "diego.fernandez@alumnos.iteso.mx", passwordHash, carrera: "Mecatrónica", telefono: "3355667788", foto: "https://i.pravatar.cc/150?img=51", descripcion: "Ruta Zapopan Norte - Campus, carro con A/C." },
    { nombre: "Mariana Ibarra", email: "mariana.ibarra@alumnos.iteso.mx", passwordHash, carrera: "Ingeniería Civil", telefono: "3333445566", foto: "https://i.pravatar.cc/150?img=25", descripcion: "Comparto viaje desde Providencia." },
    { nombre: "Hugo López", email: "hugo.lopez@alumnos.iteso.mx", passwordHash, carrera: "Ciberseguridad", telefono: "3377889900", foto: "https://i.pravatar.cc/150?img=14", descripcion: "Ruta Tlaquepaque centro - Campus ITESO." },
  ]);

  const campus = { label: "Campus ITESO", lat: 20.6076, lng: -103.4142 };
  const now = Date.now();
  const inDays = (d, h, m) => new Date(now + d * 86400000).setHours(h, m, 0, 0);

  const [tripAnaUpcoming, tripAnaCompleted, tripLuis, tripDiego, tripRegina, tripMariana] = await Trip.create([
    { driverId: ana._id, origin: { label: "Zapopan Centro", lat: 20.7236, lng: -103.3848 }, destination: campus, departureAt: new Date(inDays(1, 7, 15)), seatsTotal: 3, seatsTaken: 1, pricePerSeat: 30, notes: "Salgo puntual, hay lugar para mochilas.", status: "upcoming", distanceKm: 14.2 },
    { driverId: ana._id, origin: { label: "Av. Patria y López Mateos", lat: 20.705, lng: -103.389 }, destination: campus, departureAt: new Date(now - 3 * 86400000), seatsTotal: 2, seatsTaken: 2, pricePerSeat: 25, status: "completed", distanceKm: 9.8, completedAt: new Date(now - 3 * 86400000 + 3600000) },
    { driverId: luis._id, origin: { label: "Tlaquepaque Centro", lat: 20.6401, lng: -103.3119 }, destination: campus, departureAt: new Date(inDays(1, 6, 50)), seatsTotal: 4, seatsTaken: 1, pricePerSeat: 35, notes: "Carro cómodo, cargador USB disponible.", status: "upcoming", distanceKm: 11.4 },
    { driverId: diego._id, origin: { label: "Zapopan Norte (Base)", lat: 20.757, lng: -103.395 }, destination: campus, departureAt: new Date(inDays(1, 7, 0)), seatsTotal: 3, seatsTaken: 1, pricePerSeat: 32, notes: "A/C siempre encendido.", status: "upcoming", distanceKm: 19.6 },
    { driverId: regina._id, origin: { label: "Tonalá - Av. Tonaltecas", lat: 20.623, lng: -103.234 }, destination: campus, departureAt: new Date(inDays(1, 6, 30)), seatsTotal: 4, seatsTaken: 0, pricePerSeat: 40, status: "upcoming", distanceKm: 23.8 },
    { driverId: mariana._id, origin: { label: "Providencia", lat: 20.689, lng: -103.389 }, destination: campus, departureAt: new Date(inDays(2, 7, 10)), seatsTotal: 3, seatsTaken: 0, pricePerSeat: 27, status: "upcoming", distanceKm: 10.5 },
  ]);

  const [reqLuisPending, reqDiegoAccepted, reqAnaCompletedReq] = await Request.create([
    { tripId: tripLuis._id, passengerId: ana._id, seats: 1, message: "Me quedo en la entrada principal", status: "pending" },
    { tripId: tripDiego._id, passengerId: ana._id, seats: 1, message: "Puedo estar lista desde las 6:55", status: "accepted" },
    { tripId: tripAnaCompleted._id, passengerId: diego._id, seats: 1, message: "Gracias por el viaje", status: "accepted" },
    { tripId: tripAnaCompleted._id, passengerId: hugo._id, seats: 1, message: "Nos vemos ahí", status: "accepted" },
  ]);
  await Request.create([
    { tripId: tripAnaUpcoming._id, passengerId: regina._id, seats: 1, message: "Puedo esperar en la esquina de la plaza", status: "pending" },
    { tripId: tripAnaUpcoming._id, passengerId: mariana._id, seats: 1, message: "Voy con una amiga, ¿hay espacio para 2?", status: "pending" },
  ]);

  await Message.create([
    { requestId: reqDiegoAccepted._id, from: diego._id, text: "Hola! Confirmado tu lugar para mañana 7:00 am 🙌" },
    { requestId: reqDiegoAccepted._id, from: ana._id, text: "Perfecto, gracias. ¿En qué parte de la base te espero?" },
    { requestId: reqDiegoAccepted._id, from: diego._id, text: "Justo afuera de la caseta de Zapopan Norte, carro gris" },
  ]);

  await Rating.create([
    { tripId: tripAnaCompleted._id, raterId: ana._id, ratedUserId: diego._id, stars: 5, comment: "Muy puntual." },
    { tripId: tripAnaCompleted._id, raterId: diego._id, ratedUserId: ana._id, stars: 5, comment: "Excelente conductora." },
  ]);

  await Notification.create([
    { userId: ana._id, type: "request", text: "Regina Torres solicitó un lugar en tu viaje de mañana 7:15 am.", read: false },
    { userId: ana._id, type: "request", text: "Mariana Ibarra solicitó un lugar en tu viaje de mañana 7:15 am.", read: false },
    { userId: ana._id, type: "accepted", text: "Diego Fernández aceptó tu solicitud para el viaje de Zapopan Norte.", read: true },
  ]);

  console.log("\n✅ Seed completado. Usuarios de prueba (misma contraseña para todos):");
  console.log(`   Contraseña: ${SEED_PASSWORD}\n`);
  for (const u of [ana, luis, regina, diego, mariana, hugo]) {
    console.log(`   - ${u.email}`);
  }

  process.exit(0);
}

run().catch((err) => {
  console.error("Error en el seed:", err);
  process.exit(1);
});
