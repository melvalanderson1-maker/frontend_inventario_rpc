export default function ModalTexto({ texto, onClose }) {
  if (!texto) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">{texto}</div>
        <button onClick={onClose}>Cerrar</button>
      </div>
    </div>
  );
}