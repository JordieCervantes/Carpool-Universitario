const cookie = require("cookie");
const cookieParser = require("cookie-parser");
const { verifyToken, COOKIE_NAME } = require("../utils/jwt");
const { checkChatAccess } = require("../utils/chatAccess");
const Message = require("../models/Message");
const Notification = require("../models/Notification");
const Request = require("../models/Request");
const Trip = require("../models/Trip");

function roomName(requestId) {
  return `request:${requestId}`;
}

// Lee y verifica el JWT desde la misma cookie HttpOnly firmada que usa
// la API REST, para que el chat comparta la sesión del navegador.
function getUserIdFromHandshake(socket) {
  const raw = socket.handshake.headers.cookie;
  if (!raw) return null;
  const parsed = cookie.parse(raw);
  const signed = parsed[COOKIE_NAME];
  if (!signed) return null;
  const unsigned = cookieParser.signedCookie(signed, process.env.COOKIE_SECRET);
  if (!unsigned) return null;
  try {
    return verifyToken(unsigned).userId;
  } catch {
    return null;
  }
}

function registerChatNamespace(io) {
  const chatNamespace = io.of("/chat");

  chatNamespace.use((socket, next) => {
    const userId = getUserIdFromHandshake(socket);
    if (!userId) return next(new Error("No autenticado"));
    socket.userId = userId;
    next();
  });

  chatNamespace.on("connection", (socket) => {
    socket.on("join", async ({ requestId }, callback) => {
      const access = await checkChatAccess(requestId, socket.userId);
      if (!access.allowed) {
        return callback?.({ ok: false, error: access.reason });
      }
      socket.join(roomName(requestId));
      callback?.({ ok: true });
    });

    socket.on("message", async ({ requestId, text }, callback) => {
      if (!text || !text.trim()) return callback?.({ ok: false, error: "El mensaje no puede estar vacío." });

      const access = await checkChatAccess(requestId, socket.userId);
      if (!access.allowed) return callback?.({ ok: false, error: access.reason });

      const message = await Message.create({
        requestId,
        from: socket.userId,
        text: text.trim().slice(0, 300),
      });

      const otherUserId =
        String(access.trip.driverId) === String(socket.userId)
          ? access.request.passengerId
          : access.trip.driverId;

      await Notification.create({
        userId: otherUserId,
        type: "message",
        text: "Tienes un nuevo mensaje en el chat de un viaje.",
      });

      chatNamespace.to(roomName(requestId)).emit("message", message);
      callback?.({ ok: true, message });
    });

    socket.on("typing", ({ requestId }) => {
      socket.to(roomName(requestId)).emit("typing", { userId: socket.userId });
    });

    socket.on("disconnect", () => {
      // No se requiere limpieza adicional: Socket.IO libera las salas del socket.
    });
  });

  return chatNamespace;
}

module.exports = { registerChatNamespace };
