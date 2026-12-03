import React, { useState } from "react";
import Sidebar from "./Sidebar";
import "./Sidebar.css";
import "./layout.css";
import Topbar from "./Topbar";
import { Outlet, Link, useLocation } from "react-router-dom";


import { usePermissions } from "../auth/usePermissions";

/* Iconos de trazo (sin emojis ni dependencias externas) */
const ICONS = {
  box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
  receipt:
    "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",
  check: "M12 21a9 9 0 100-18 9 9 0 000 18zM8.5 12.5l2.5 2.5 4.5-5",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  arrow: "M5 12h14M13 6l6 6-6 6",
};

function Icon({ name, size = 24 }) {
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

const MODULOS = [
  {
    to: "productos",
    icon: "box",
    title: "Productos",
    text: "Ver y buscar productos",
  },
  {
    to: "movimientos",
    icon: "receipt",
    title: "Movimientos",
    text: "Entradas y salidas",
  },
  {
    to: "aprobaciones",
    icon: "check",
    title: "Aprobaciones",
    text: "Pendientes de logística",
  },
  {
    to: "reportes",
    icon: "chart",
    title: "Reportes",
    text: "Generar informes",
  },
];

export default function AppLayout() {
  const location = useLocation();
  const { can } = usePermissions();
  const esHome = location.pathname === "/app" || location.pathname === "/app/";

  const modulosVisibles = MODULOS.filter((m) => can(m.permiso));

  // Estado global del menú
  const [menuOpen, setMenuOpen] = useState(true);

  return (
    <div className="ventas-shell">
      {/* Un solo menú para todos los roles */}
      <Sidebar open={menuOpen} setOpen={setMenuOpen} />
      <Topbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <main className={`ventas-main ${!menuOpen ? "full" : ""}`}>
        
        {/* ===== Cabecera ===== */}


        {/* ===== Accesos (solo en la página principal) ===== */}
        {esHome && (
          <section className="ventas-section" aria-label="Accesos rápidos">
            <ul className="ventas-grid">
              {modulosVisibles.map((m) => (
                <li key={m.to}>
                  <Link className="ventas-card" to={m.to}>
                    <span className="ventas-card-icon">
                      <Icon name={m.icon} />
                    </span>

                    <span className="ventas-card-body">
                      <h2>{m.title}</h2>
                      <p>{m.text}</p>
                    </span>

                    <span className="ventas-card-go" aria-hidden="true">
                      <Icon name="arrow" size={18} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Outlet />
      </main>
    </div>
  );
}