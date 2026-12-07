/* ============================================================
   Carpooling Universitario - Navegación y utilidades de UI
   (navbar, bottom-nav, notificaciones, toasts)
   ============================================================ */

const CU_LINKS = [
  { href: "index.html", label: "Inicio", icon: "bi-house-door" },
  { href: "buscar-viaje.html", label: "Buscar", icon: "bi-search" },
  { href: "publicar-viaje.html", label: "Publicar", icon: "bi-plus-circle" },
  { href: "mis-viajes.html", label: "Mis viajes", icon: "bi-car-front" },
  { href: "mis-solicitudes.html", label: "Solicitudes", icon: "bi-send" },
  { href: "historial.html", label: "Historial", icon: "bi-clock-history" }
];

function cuCurrentPage() {
  return location.pathname.split("/").pop() || "index.html";
}

async function cuRenderNavbar(targetId = "cu-navbar-placeholder") {
  const el = document.getElementById(targetId);
  if (!el) return;
  const user = cuGetCachedUser();
  if (!user) return;

  const current = cuCurrentPage();
  let unread = 0;
  try {
    const { data } = await cuApi.get("/notifications/unread");
    unread = data.length;
    window.__cuNotifications = data;
  } catch (_) { /* si falla, se omite el badge */ }

  const desktopLinks = CU_LINKS.map(l => `
    <li class="nav-item">
      <a class="nav-link ${current === l.href ? "active" : ""}" href="${l.href}">
        <i class="bi ${l.icon} me-1"></i>${l.label}
      </a>
    </li>`).join("");

  el.innerHTML = `
  <nav class="navbar navbar-expand-md cu-navbar sticky-top py-2">
    <div class="container">
      <a class="navbar-brand" href="index.html">
        <span class="cu-logo-badge"><i class="bi bi-signpost-split-fill"></i></span>
        CarpoolU
      </a>
      <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#cuNavCollapse">
        <i class="bi bi-list fs-2"></i>
      </button>
      <div class="collapse navbar-collapse" id="cuNavCollapse">
        <ul class="navbar-nav mx-auto cu-desktop-links">${desktopLinks}
          <li class="nav-item">
            <a class="nav-link ${current === "chat.html" ? "active" : ""}" href="chat.html">
              <i class="bi bi-chat-dots me-1"></i>Chat
            </a>
          </li>
        </ul>
        <div class="d-flex align-items-center gap-3 mt-3 mt-md-0">
          <a href="#" class="position-relative text-decoration-none" id="cuNotifBtn" title="Notificaciones">
            <i class="bi bi-bell fs-5 text-secondary"></i>
            ${unread > 0 ? `<span class="badge-dot">${unread}</span>` : ""}
          </a>
          <div class="dropdown">
            <a href="#" class="d-flex align-items-center gap-2 text-decoration-none dropdown-toggle" data-bs-toggle="dropdown">
              <img src="${user.foto}" class="cu-avatar" alt="Avatar de ${user.nombre}">
              <span class="d-none d-lg-inline text-dark fw-medium">${user.nombre.split(" ")[0]}</span>
            </a>
            <ul class="dropdown-menu dropdown-menu-end">
              <li><a class="dropdown-item" href="perfil.html"><i class="bi bi-person me-2"></i>Mi perfil</a></li>
              <li><a class="dropdown-item" href="historial.html"><i class="bi bi-clock-history me-2"></i>Historial</a></li>
              <li><hr class="dropdown-divider"></li>
              <li><a class="dropdown-item text-danger" href="#" onclick="cuLogout(); return false;"><i class="bi bi-box-arrow-right me-2"></i>Cerrar sesión</a></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </nav>`;

  document.getElementById("cuNotifBtn").addEventListener("click", function (e) {
    e.preventDefault();
    cuShowNotifPanel(this);
  });
}

function cuShowNotifPanel(anchor) {
  let panel = document.getElementById("cuNotifPanel");
  if (panel) { panel.remove(); return; }

  const notifications = window.__cuNotifications || [];
  const items = notifications.map(n => `
    <div class="d-flex gap-2 align-items-start py-2 border-bottom">
      <i class="bi ${n.type === 'request' ? 'bi-person-plus' : n.type === 'message' ? 'bi-chat-dots' : 'bi-check-circle'}"
         style="color:${!n.read ? 'var(--cu-accent)' : '#aaa'}"></i>
      <div class="flex-grow-1">
        <div class="small ${!n.read ? 'fw-semibold' : ''}">${n.text}</div>
        <div class="small cu-muted">${new Date(n.createdAt).toLocaleString("es-MX")}</div>
      </div>
    </div>`).join("");

  panel = document.createElement("div");
  panel.id = "cuNotifPanel";
  panel.className = "cu-card position-absolute";
  panel.style.cssText = "width:320px; max-height:380px; overflow-y:auto; z-index:1050; right:1rem; top:60px; padding:0.75rem 1rem;";
  panel.innerHTML = `<div class="fw-semibold mb-2">Notificaciones</div>${items || '<div class="cu-muted small">Sin notificaciones</div>'}`;
  document.body.appendChild(panel);

  setTimeout(() => {
    document.addEventListener("click", function handler(ev) {
      if (!panel.contains(ev.target) && ev.target !== anchor) {
        panel.remove();
        document.removeEventListener("click", handler);
      }
    });
  }, 0);
}

function cuRenderBottomNav(targetId = "cu-bottomnav-placeholder") {
  const el = document.getElementById(targetId);
  if (!el) return;
  const current = cuCurrentPage();
  const items = [
    { href: "index.html", label: "Inicio", icon: "bi-house-door" },
    { href: "buscar-viaje.html", label: "Buscar", icon: "bi-search" },
    { href: "publicar-viaje.html", label: "Publicar", icon: "bi-plus-circle" },
    { href: "mis-solicitudes.html", label: "Solicitudes", icon: "bi-send" },
    { href: "chat.html", label: "Chat", icon: "bi-chat-dots" }
  ];
  el.innerHTML = `
  <nav class="cu-bottom-nav">
    ${items.map(i => `
      <a class="cu-bottom-link ${current === i.href ? "active" : ""}" href="${i.href}">
        <i class="bi ${i.icon}"></i>${i.label}
      </a>`).join("")}
  </nav>`;
}

/* ---------- Toasts genéricos ---------- */
function cuToast(message, variant = "success") {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container position-fixed bottom-0 end-0 p-3";
    document.body.appendChild(container);
  }
  const id = "t" + Date.now();
  const icon = variant === "success" ? "bi-check-circle-fill" : variant === "danger" ? "bi-x-circle-fill" : "bi-info-circle-fill";
  const toastHtml = `
    <div id="${id}" class="toast align-items-center border-0 text-white bg-${variant === 'danger' ? 'danger' : variant === 'warning' ? 'warning' : 'success'}" role="alert">
      <div class="d-flex">
        <div class="toast-body"><i class="bi ${icon} me-2"></i>${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>`;
  container.insertAdjacentHTML("beforeend", toastHtml);
  const toastEl = document.getElementById(id);
  const toast = new bootstrap.Toast(toastEl, { delay: 3200 });
  toast.show();
  toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
}
