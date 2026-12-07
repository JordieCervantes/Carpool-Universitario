/* ============================================================
   Carpooling Universitario - Cliente de la API real
   Reemplaza los datos hardcodeados del prototipo (data.js) por
   peticiones fetch() con cookies de sesión (JWT HttpOnly).
   ============================================================ */

// En producción (Render), sirve el backend y el front-end desde el
// mismo origen y deja esto vacío ("/api"); en desarrollo local apunta
// al puerto del backend.
const CU_API_BASE = window.CU_API_BASE || "https://carpoolu-backend.onrender.com/api";
// Base para la conexión de Socket.IO (mismo host, sin el sufijo /api).
const CU_SOCKET_BASE = CU_API_BASE.replace(/\/api\/?$/, "");

async function cuApiRequest(path, { method = "GET", body } = {}) {
  const options = {
    method,
    credentials: "include", // envía/recibe la cookie HttpOnly del JWT
  };
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${CU_API_BASE}${path}`, options);
  } catch (networkErr) {
    const err = new Error("No se pudo contactar al servidor. Verifica tu conexión.");
    err.status = 0;
    throw err;
  }

  let json = null;
  try {
    json = await res.json();
  } catch (_) {
    // respuesta sin cuerpo (p. ej. 204)
  }

  if (!res.ok) {
    const err = new Error((json && json.message) || `Error ${res.status}`);
    err.status = res.status;
    err.errors = json && json.errors;
    throw err;
  }
  return json; // { success, message, data }
}

const cuApi = {
  get: (path) => cuApiRequest(path),
  post: (path, body) => cuApiRequest(path, { method: "POST", body }),
  put: (path, body) => cuApiRequest(path, { method: "PUT", body }),
};

/* ---------- Sesión ---------- */

let CU_CURRENT_USER = null;

async function cuFetchCurrentUser() {
  try {
    const { data } = await cuApi.get("/users/me");
    CU_CURRENT_USER = data;
    return data;
  } catch (err) {
    CU_CURRENT_USER = null;
    return null;
  }
}

function cuGetCachedUser() {
  return CU_CURRENT_USER;
}

async function cuLogout() {
  try { await cuApi.post("/auth/logout"); } catch (_) { /* ignorar */ }
  window.location.href = "login.html";
}

/**
 * Llamar al inicio de cada página protegida. Verifica la sesión contra
 * el backend (no basta con localStorage, el JWT vive en una cookie
 * HttpOnly que el servidor valida), pinta navbar/bottom-nav y regresa
 * el usuario. Si no hay sesión, redirige a login.html.
 */
async function cuInitPage() {
  const user = await cuFetchCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return null;
  }
  await cuRenderNavbar();
  cuRenderBottomNav();
  return user;
}

/* ---------- Helpers de formato (iguales al prototipo original) ---------- */

const CU_STATUS_LABELS = {
  upcoming: "Próximo", ongoing: "En curso", completed: "Completado", cancelled: "Cancelado",
  pending: "Pendiente", accepted: "Aceptada", rejected: "Rechazada"
};

function cuStatusBadge(status) {
  const label = CU_STATUS_LABELS[status] || status;
  return `<span class="badge-status badge-${status}">${label}</span>`;
}

function cuFormatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" }) +
    " · " + d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
}

function cuIsInstitutionalEmail(email) {
  return email.toLowerCase().trim().endsWith("@alumnos.iteso.mx");
}

/** Muestra un spinner en el botón mientras corre una función async real. */
async function cuWithSpinner(button, asyncFn) {
  const originalHtml = button.innerHTML;
  button.disabled = true;
  button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Procesando...';
  try {
    await asyncFn();
  } finally {
    button.disabled = false;
    button.innerHTML = originalHtml;
  }
}

/** Pinta un mapa de errores de express-validator sobre los inputs del formulario. */
function cuApplyFieldErrors(form, errors) {
  form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
  if (!errors) return;
  for (const [field, message] of Object.entries(errors)) {
    const input = form.querySelector(`[name="${field}"], #${field}`);
    if (input) {
      input.classList.add("is-invalid");
      const feedback = input.parentElement.querySelector(".invalid-feedback") ||
        input.closest(".mb-3, .col-12, .col-md-6")?.querySelector(".invalid-feedback");
      if (feedback) feedback.textContent = message;
    }
  }
}
