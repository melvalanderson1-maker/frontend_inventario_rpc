import React from "react";
import "./ModalRechazarCambioAlmacen.css";

export default function ModalRechazarCambioAlmacen({
  motivo,
  onChangeMotivo,
  onCancel,
  onConfirm,
  procesando = false,
}) {
  return (
    <div className="pr-overlay">
      <div className="pr-card">
        <div className="pr-title-row">
          <span className="pr-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </span>
          <h3 className="pr-title">¿Rechazar este cambio?</h3>
        </div>
        <span className="pr-warning">⚠ Esta acción no se puede deshacer</span>

        <label className="pr-label">Motivo del rechazo *</label>
        <input
          type="text"
          className="pr-input"
          placeholder="Motivo del rechazo"
          value={motivo}
          onChange={(e) => onChangeMotivo(e.target.value)}
          autoFocus
        />

        <div className="pr-actions">
          <button className="pr-btn pr-btn-cancel" onClick={onCancel}>
            Cancelar
          </button>
          <button
            className="pr-btn pr-btn-danger"
            onClick={onConfirm}
            disabled={procesando || !motivo.trim()}
          >
            {procesando ? "Procesando..." : "Rechazar"}
          </button>
        </div>
      </div>
    </div>
  );
}