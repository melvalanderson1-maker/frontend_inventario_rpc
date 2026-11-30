import React, { useContext, useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./MenuVentas.css";

/* Iconos de trazo (sin emojis ni dependencias externas) */
const ICONS = {
  home: "M4 11l8-7 8 7v9a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z",
  box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  menu: "M4 7h16M4 12h16M4 17h16",
  chevL: "M15 6l-6 6 6 6",
  logout: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

const LINKS = [
  { to: "/ventas", label: "Dashboard", icon: "home", end: true },
  { to: "/ventas/productos", label: "Productos", icon: "box" },
  { to: "/ventas/movimientos", label: "Movimientos", icon: "receipt" },
  { to: "/ventas/inventory", label: "Reportes", icon: "chart" },
];

/* "ADMIN_VENTAS" -> "Admin ventas" */
const formatRol = (rol = "") => {
  const t = rol.replace(/_/g, " ").toLowerCase().trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const getInitials = (text = "") =>
  text
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "U";

const isMobile = () =>
  typeof window !== "undefined" && window.innerWidth <= 768;

export default function MenuVentas({ open: propOpen, setOpen: setPropOpen }) {
  const { usuario, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [openLocal, setOpenLocal] = useState(propOpen ?? true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const controlled =
    typeof propOpen === "boolean" && typeof setPropOpen === "function";
  const isOpen = controlled ? propOpen : openLocal;
  const esVentas = location.pathname.startsWith("/ventas");

  const setOpen = (value) => {
    if (controlled) setPropOpen(value);
    else setOpenLocal(value);
  };

  /* Sincroniza el menú con la ruta: abierto dentro de /ventas, cerrado fuera.
     En celular no se abre solo, para no tapar el contenido. */
  useEffect(() => {
    setOpen(esVentas && !isMobile());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  /* Cerrar la ventana de cerrar sesión con Escape */
  useEffect(() => {
    if (!showLogoutModal) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setShowLogoutModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showLogoutModal]);

  /* Los hooks van antes de este return: así siempre se ejecutan en el mismo orden */
  if (!usuario) return null;

  const nombre = usuario.nombre || usuario.email;

  const confirmLogout = () => {
    logout();
    navigate("/login");
  };

  /* Al navegar desde el menú, solo se cierra en pantallas pequeñas */
  const handleNavClick = () => {
    if (isMobile()) setOpen(false);
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          className="mv-toggle"
          onClick={() => setOpen(true)}
          title="Mostrar menú"
          aria-label="Mostrar menú"
          aria-expanded="false"
        >
          <Icon name="menu" size={22} />
        </button>
      )}

      {/* Fondo oscuro para cerrar el menú tocando fuera (solo celular) */}
      {isOpen && (
        <div
          className="mv-overlay"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`mv-sidebar ${isOpen ? "is-open" : "is-closed"}`}
        aria-label="Menú de ventas"
      >
        <div className="mv-head">
          <div className="mv-brand">
            <span className="mv-brand-mark" aria-hidden="true" />
            <span className="mv-brand-text">
              <small>GRUPO RPC</small>
              <strong>Ventas</strong>
            </span>
          </div>

          <button
            type="button"
            className="mv-collapse"
            onClick={() => setOpen(false)}
            title="Ocultar menú"
            aria-label="Ocultar menú"
            aria-expanded="true"
          >
            <Icon name="chevL" size={18} />
          </button>
        </div>

        <nav className="mv-nav" aria-label="Secciones de ventas">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={handleNavClick}
              className={({ isActive }) =>
                `mv-link${isActive ? " is-active" : ""}`
              }
            >
              <Icon name={l.icon} />
              <span>{l.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mv-footer">
          <div className="mv-user">
            <span className="mv-avatar" aria-hidden="true">
              {getInitials(nombre)}
            </span>
            <span className="mv-user-info">
              <span className="mv-user-name">{nombre}</span>
              <span className="mv-user-rol">{formatRol(usuario.rol)}</span>
            </span>
          </div>

          <button
            type="button"
            className="mv-logout"
            onClick={() => setShowLogoutModal(true)}
          >
            <Icon name="logout" size={18} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {showLogoutModal && (
        <div
          className="mv-modal-backdrop"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            className="mv-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mv-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="mv-modal-title">¿Cerrar sesión?</h3>
            <p>Se cerrará tu sesión actual y deberás iniciar nuevamente.</p>
            <div className="mv-modal-actions">
              <button
                type="button"
                className="mv-btn mv-btn--ghost"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="mv-btn mv-btn--gold"
                onClick={confirmLogout}
              >
                Sí, cerrar sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}