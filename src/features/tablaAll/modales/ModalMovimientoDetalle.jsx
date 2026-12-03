import React, { useEffect, useState, useRef } from "react";
import api from "../../../api/api";
import "./ModalMovimientoDetalle.css";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { FaWhatsapp, FaDownload } from "react-icons/fa";
import { usePermissions } from "../../../auth/usePermissions.js";

export default function ModalMovimientoDetalle({ movimientoId, onClose, onSuccess, modoValidar = false, soloLectura = false }) {  const [movimiento, setMovimiento] = useState(null);
  const { apiFlujo } = usePermissions();
  const [cantidadReal, setCantidadReal] = useState(0);
  const [formato, setFormato] = useState("pdf");
  const contentRef = useRef();

  const [modalImagen, setModalImagen] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState(null);

  const [observacionesConta, setObservacionesConta] = useState("");
  const [toast, setToast] = useState(null);
  const [guardadoGeneral, setGuardadoGeneral] = useState(false);



  const [imagenesGuardadas, setImagenesGuardadas] = useState([]);
  const [imagenesNuevas, setImagenesNuevas] = useState([]);

  const [loadingGuardar, setLoadingGuardar] = useState(false);


    /* ANCHO DEL SIDEBAR (el modal se pega a su derecha) */
  const [sidebarW, setSidebarW] = useState(0);

  useEffect(() => {
    const candidatos = () =>
      Array.from(
        document.querySelectorAll(
          "aside, nav, [class*='sidebar' i], [class*='side-bar' i], [class*='sidenav' i]"
        )
      ).filter(el => !el.closest(".modal-overlay"));

    const medir = () => {
      if (window.innerWidth <= 768) return setSidebarW(0);

      let w = 0;
      candidatos().forEach(el => {
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") return;

        const r = el.getBoundingClientRect();
        const pegadoIzq = r.left <= 1;
        const altoCasiTotal = r.height >= window.innerHeight * 0.6;
        const razonable = r.width > 0 && r.width < window.innerWidth * 0.6;

        if (pegadoIzq && altoCasiTotal && razonable) w = Math.max(w, r.right);
      });

      setSidebarW(Math.round(w));
    };

    medir();

    const ro = new ResizeObserver(medir);
    candidatos().forEach(el => ro.observe(el));

    window.addEventListener("resize", medir);
    document.addEventListener("transitionend", medir);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", medir);
      document.removeEventListener("transitionend", medir);
    };
  }, []);





  useEffect(() => {
    if (!movimientoId) return;

    api
      .get(`/api/contabilidad/movimientos/${movimientoId}/detalle-lectura`)
      .then((res) => {
        setMovimiento(res.data);

        const imagenesConta =
          typeof res.data.imagenes_contabilidad === "string"
            ? JSON.parse(res.data.imagenes_contabilidad)
            : res.data.imagenes_contabilidad || [];

        setImagenesGuardadas(imagenesConta);

        setCantidadReal(res.data.cantidad_real || res.data.cantidad || 0);
        setObservacionesConta(res.data.observaciones_contabilidad || "");
        setGuardadoGeneral(
          !!res.data.cantidad_real && !!res.data.observaciones_contabilidad
        );
      })
      .catch(() => {
        alert("No se pudo cargar el detalle.");
        onClose();
      });
  }, [movimientoId]);

  if (!movimiento) return null;

  const formatPrecio = (precio) =>
    precio == null ? "-" : `S/ ${Number(precio).toFixed(2)}`;

  const formatFecha = (fecha) => {
    if (!fecha) return "-";
    const d = new Date(fecha);
    if (isNaN(d)) return "-";
    return d.toLocaleString();
  };

  const abrirModal = (url) => {
    setModalImagen(url);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setModalAbierto(true);
  };

  const cerrarModal = () => setModalAbierto(false);

const handleGuardarGeneral = async () => {
  if (loadingGuardar) return; // 🔥 BLOQUEA DOBLE CLICK

  if (!cantidadReal) return setToast("Ingrese cantidad real");
  if (!observacionesConta.trim())
    return setToast("Ingrese observaciones");

  try {
    setLoadingGuardar(true); // 🔥 ACTIVA LOADING

    const formData = new FormData();
    formData.append("cantidad_real", cantidadReal);
    formData.append("observaciones_contabilidad", observacionesConta);
    if (modoValidar) formData.append("validar", "1");

    imagenesNuevas.forEach((img) =>
      formData.append("imagenes", img.file)
    );

    const res = await api.post(
      `${apiFlujo}/movimientos/${movimiento.id}/guardar-general`,
      formData
    );

    setImagenesGuardadas(res.data.imagenes || []);

    setMovimiento(prev => ({
      ...prev,
      usuario_contabilidad: res.data.usuario_contabilidad,
      fecha_validacion_contabilidad: res.data.fecha_validacion_contabilidad,
      cantidad_real: cantidadReal,
      observaciones_contabilidad: observacionesConta
    }));

    setImagenesNuevas([]);
    setGuardadoGeneral(true);

    if (modoValidar) {
      setToast("Validado con éxito ");
      setTimeout(() => {
        setToast(null);
        onSuccess?.();
      }, 1200);
    } else {
      setToast("Guardado con éxito ");
      setTimeout(() => setToast(null), 3000);
    }

  } catch (err) {
    setToast(err.response?.data?.error || "Error guardando");
    setTimeout(() => setToast(null), 3000);
  } finally {
    setLoadingGuardar(false); // 🔥 DESACTIVA LOADING SIEMPRE
  }
};

  const renderEvidencias = (imagenes) => {
    if (!imagenes || imagenes.length === 0) return "-";

    return (
      <div className="imagenes-grid">
        {imagenes.map((img, index) => (
          <img
            key={index}
            src={img.url}
            alt="evidencia"
            onClick={() => abrirModal(img.url)}
          />
        ))}
      </div>
    );
  };

  const imagenesCompras =
    typeof movimiento.imagenes === "string"
      ? JSON.parse(movimiento.imagenes || "[]")
      : movimiento.imagenes || [];

  return (
    <div
      className="modal-overlay"
      style={{ left: sidebarW }}
      onClick={onClose}
    >
      {toast && <div className="toast-success">{toast}</div>}



      {modalAbierto && (
        <div
          className="modal-img-viewer"
          onClick={e => {
            e.stopPropagation();
            cerrarModal();
          }}
        >
          <button
            type="button"
            className="img-viewer-close"
            aria-label="Cerrar imagen"
            onClick={e => {
              e.stopPropagation();
              cerrarModal();
            }}
          >
            ✕
          </button>

          <img
            src={modalImagen}
            alt="evidencia"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}

      <div className="modal-content" onClick={(e) => e.stopPropagation()}>

        {loadingGuardar && (
          <div className="loading-overlay">
            <div className="spinner"></div>
          </div>
        )}
        <div className="modal-header">
          <h2>
            <span className="modal-title-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                <rect x="9" y="3" width="6" height="4" rx="1" />
                <path d="m9 14 2 2 4-4" />
              </svg>
            </span>
            {modoValidar ? "Validar movimiento" : "Detalle del Movimiento"}
          </h2>
        </div>

        <div ref={contentRef} className="modal-body">

          {/* ======= MATRIZ 2x3 ======= */}
          <div className="matrix-2x3">
            <div>
              <label>Tipo</label>
              <span>{movimiento.tipo_movimiento}</span>
            </div>
            <div>
              <label>OP Vinculada</label>
              <span>{movimiento.op_vinculada || "-"}</span>
            </div>
            <div>
              <label>Empresa</label>
              <span>{movimiento.empresa}</span>
            </div>
            <div>
              <label>Fabricante</label>
              <span>{movimiento.fabricante || "-"}</span>
            </div>
            <div>
              <label>Almacén</label>
              <span>{movimiento.almacen || "-"}</span>
            </div>
            <div>
              <label>Costo</label>
              <span>{formatPrecio(movimiento.precio)}</span>
            </div>

            <div>
              <label>N° Orden</label>
              <span>{movimiento.numero_orden || "-"}</span>
            </div>
            <div>
              <label>Estado</label>
              <span>{movimiento.estado.replaceAll("_", " ")}</span>
            </div>


          </div>

          {/* ======= PROCESO: COMPRAS / LOGÍSTICA / CONTABILIDAD ======= */}
          <div className="matrix-3cols">

            {/* COMPRAS */}
            <div className="col col-compras">
              <h4>Compras</h4>

              <div className="fields fields-2">
                <div className="field">
                  <span className="field-label">Usuario</span>
                  <span className="field-value">{movimiento.usuario_creador || "-"}</span>
                </div>
                <div className="field">
                  <span className="field-label">Fecha de registro</span>
                  <span className="field-value">{formatFecha(movimiento.fecha_creacion)}</span>
                </div>
                <div className="field">
                  <span className="field-label">Cantidad solicitada</span>
                  <span className="field-value">{movimiento.cantidad_solicitada ?? "-"}</span>
                </div>
                <div className="field">
                  <span className="field-label">Observaciones</span>
                  <span className="field-value">{movimiento.observaciones || "-"}</span>
                </div>
              </div>
            </div>

            {/* LOGÍSTICA */}
            <div className="col col-logistica">
              <h4>Logística</h4>

              <div className="col-split">
                <div className="fields">
                  <div className="field">
                    <span className="field-label">Usuario</span>
                    <span className="field-value">{movimiento.usuario_logistica || "-"}</span>
                  </div>
                  <div className="field">
                    <span className="field-label">Fecha de validación</span>
                    <span className="field-value">{formatFecha(movimiento.fecha_validacion_logistica)}</span>
                  </div>
                  <div className="field">
                    <span className="field-label">Cantidad validada</span>
                    <span className="field-value">{movimiento.cantidad ?? "-"}</span>
                  </div>
                </div>

                <div className="evid-box">
                  <span className="field-label">Evidencias</span>
                  {renderEvidencias(imagenesCompras)}
                </div>
              </div>

              <div className="field">
                <span className="field-label">Observaciones</span>
                <span className="field-value">{movimiento.observacion_logistica || "-"}</span>
              </div>
            </div>

            {/* CONTABILIDAD */}
            <div className="col col-conta">
              <h4>Contabilidad</h4>

              <div className="col-split">
                <div className="fields">
                  <div className="field">
                    <span className="field-label">Usuario</span>
                    <span className="field-value">{movimiento.usuario_contabilidad || "-"}</span>
                  </div>
                  <div className="field">
                    <span className="field-label">Fecha de validación</span>
                    <span className="field-value">{formatFecha(movimiento.fecha_validacion_contabilidad)}</span>
                  </div>

                  {movimiento.estado === "RECHAZADO_CONTABILIDAD" && (
                    <div className="field">
                      <span className="field-label">Motivo de rechazo</span>
                      {movimiento.motivo_contabilidad ? (
                        <span className="motivo-contabilidad">
                          {movimiento.motivo_contabilidad}
                        </span>
                      ) : (
                        <span className="field-value">-</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="evid-box">
                  <span className="field-label">Evidencias</span>
                  {renderEvidencias(imagenesGuardadas)}

                  {/* PREVIEW NUEVAS */}
                  {imagenesNuevas.length > 0 && (
                    <div className="imagenes-grid">
                      {imagenesNuevas.map((img) => (
                        <div key={img.id} className="preview-wrapper">
                          <img src={img.url} alt="preview" />
                          <button
                            type="button"
                            className="btn-remove"
                            onClick={() => {
                              setImagenesNuevas(prev =>
                                prev.filter(i => i.id !== img.id)
                              );
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <label
                    className="btn-adjuntar"
                    style={soloLectura ? { display: "none" } : undefined}
                  >
                    + Adjuntar imágenes
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const files = Array.from(e.target.files);

                        const nuevas = files.map(file => ({
                          id: crypto.randomUUID(),
                          file,
                          url: URL.createObjectURL(file)
                        }));

                        setImagenesNuevas(prev => [...prev, ...nuevas]);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="field field-grow">
                <span className="field-label">Observaciones</span>
                <textarea
                  value={observacionesConta}
                  onChange={(e) => setObservacionesConta(e.target.value)}
                  readOnly={soloLectura}
                  placeholder="Escriba las observaciones de contabilidad..."
                />
              </div>

              <div
                className="conta-actions"
                style={soloLectura ? { display: "none" } : undefined}
              >
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={cantidadReal}
                  onChange={(e) => {
                    const soloNumeros = e.target.value.replace(/\D/g, "");
                    setCantidadReal(soloNumeros);
                  }}
                />
                <button
                  onClick={handleGuardarGeneral}
                  disabled={loadingGuardar}
                  className={guardadoGeneral ? "btn-guardado" : "btn-guardar"}
                >
                  {loadingGuardar
                    ? "Procesando..."
                    : modoValidar
                      ? "Guardar y validar"
                      : guardadoGeneral
                        ? "✓ Guardado"
                        : "Guardar"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <button className="modal-close-btn" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </div>
  );
}
