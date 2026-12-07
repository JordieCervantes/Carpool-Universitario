const jwt = require("jsonwebtoken");

const COOKIE_NAME = "cu_token";

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

function sendTokenCookie(res, userId) {
  const token = signToken(userId);
  const isProd = process.env.NODE_ENV === "production";
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd, // requiere HTTPS en producción (Render lo sirve por defecto)
    sameSite: isProd ? "none" : "lax",
    signed: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
  });
}

function clearTokenCookie(res) {
  res.clearCookie(COOKIE_NAME);
}

module.exports = { COOKIE_NAME, signToken, verifyToken, sendTokenCookie, clearTokenCookie };
