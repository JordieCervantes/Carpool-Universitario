require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { Server } = require("socket.io");

const connectDB = require("./src/config/db");
const apiRoutes = require("./src/routes");
const { notFound, errorHandler } = require("./src/middlewares/errorHandler");
const { registerChatNamespace } = require("./src/sockets/chat");

const app = express();
const server = http.createServer(app);

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://127.0.0.1:5500";

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser(process.env.COOKIE_SECRET));

app.get("/api/health", (req, res) => res.json({ success: true, message: "CarpoolU API arriba 🚗" }));
app.use("/api", apiRoutes);

app.use(notFound);
app.use(errorHandler);

const io = new Server(server, {
  cors: { origin: CLIENT_ORIGIN, credentials: true },
});
registerChatNamespace(io);

const PORT = process.env.PORT || 4000;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`[server] CarpoolU API escuchando en el puerto ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("[server] no se pudo conectar a MongoDB:", err.message);
    process.exit(1);
  });
