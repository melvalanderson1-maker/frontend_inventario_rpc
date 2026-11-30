import React from "react";
import "./LoadingOverlay.css";

/**
 * Overlay de carga reutilizable.
 *
 * Props:
 *  - show:       boolean, muestra u oculta el overlay
 *  - title:      texto principal (ej. "Cargando dashboard")
 *  - subtitle:   texto secundario
 *  - fullscreen: true = cubre toda la pantalla (por defecto)
 *                false = cubre solo el contenedor padre (que debe tener position: relative)
 */
export default function LoadingOverlay({
  show = false,
  title = "Cargando",
  subtitle = "Por favor espera un momento...",
  fullscreen = true
}) {
  if (!show) return null;

  return (
    <div
      className={`lo-overlay ${fullscreen ? "lo-fullscreen" : "lo-contained"}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="lo-card">
        <div className="lo-spinner" aria-hidden="true"></div>
        <div className="lo-title">{title}</div>
        <div className="lo-subtitle">{subtitle}</div>
      </div>
    </div>
  );
}