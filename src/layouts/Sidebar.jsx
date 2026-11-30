import React, {
  useContext,
  useEffect,
  useState,
} from "react";

import {
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { usePermissions } from "../auth/usePermissions";
import { AuthContext } from "../context/AuthContext";
import "./Sidebar.css";

const ICONS = {
home: "M4 11l8-7 8 7v9a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z",
  box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  menu: "M4 7h16M4 12h16M4 17h16",
  chevL: "M15 6l-6 6 6 6",
  logout: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
  check: "M12 21a9 9 0 100-18 9 9 0 000 18zM8.5 12.5l2.5 2.5 4.5-5",
  users: "M16 20v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM21 20v-2a4 4 0 00-3-3.9M16 3.1a3.5 3.5 0 010 6.8",
  moon: "M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z",
  sun: "M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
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

const ITEMS = [
  { to: "/app/productos",    label: "Productos",    icon: "box",     permiso: "productos:ver" },
  { to: "/app/movimientos",  label: "Movimientos",  icon: "receipt", permiso: "movimientos:ver" },
  { to: "/app/inventory",    label: "Dashboard",    icon: "home",    permiso: "dashboard:ver" },
  { to: "/app/usuarios",     label: "Usuarios",     icon: "users",   permiso: "usuarios:gestionar" },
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

export default function Sidebar({ open: propOpen, setOpen: setPropOpen }) {
  const { usuario, logout } = useContext(AuthContext);
  const { can } = usePermissions();
  const location = useLocation();
  const navigate = useNavigate();
  const [openLocal, setOpenLocal] = useState(propOpen ?? true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

    const [dark, setDark] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    const theme = dark ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [dark]);

  const controlled =
    typeof propOpen === "boolean" && typeof setPropOpen === "function";
  const isOpen = controlled ? propOpen : openLocal;
  const esApp = location.pathname.startsWith("/app");

  const setOpen = (value) => {
    if (controlled) setPropOpen(value);
    else setOpenLocal(value);
  };

  /* Sincroniza el menú con la ruta: abierto dentro de /ventas, cerrado fuera.
     En celular no se abre solo, para no tapar el contenido. */
  useEffect(() => {
    setOpen(esApp && !isMobile());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);
  
  /* Marca en <html> si el menú está abierto (lo usan los modales) */
  useEffect(() => {
    document.documentElement.classList.toggle("sb-open", isOpen);
    return () => document.documentElement.classList.remove("sb-open");
  }, [isOpen]);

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

  const itemsVisibles = ITEMS.filter((i) => can(i.permiso));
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
        aria-label="Menú de inventario"
      >
        <div className="mv-head">
          <div className="mv-brand">
            <span className="mv-brand-mark" aria-hidden="true" />
            <span className="mv-brand-text">
              <small>GRUPO RPC</small>
              <strong>Inventario</strong>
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

        <nav className="mv-nav" aria-label="Secciones de inventario">
          {itemsVisibles.map((l) => (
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

          <button
            type="button"
            className="mv-theme"
            onClick={() => setDark((d) => !d)}
            aria-pressed={dark}
            title={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          >
            <Icon name={dark ? "sun" : "moon"} size={18} />
            <span>{dark ? "Modo claro" : "Modo oscuro"}</span>
          </button>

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
