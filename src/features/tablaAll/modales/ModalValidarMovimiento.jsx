import React, { useEffect, useState, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import api from "../../../api/api";
import { resolveImageUrl } from "../../../utils/imageUrl";
import SelectOrInput from "../../../shared/components/SelectOrInput";
import { API } from "../../../auth/permissions.js";
import "./Validacionesmodal.css";

export default function ModalValidarMovimiento({
  movimiento,
  onClose,
  onSuccess,
}) {
  // RECHAZADO_LOGISTICA = lo corrige Compras; lo demás = Logística
  const esCompras = movimiento.estado === "RECHAZADO_LOGISTICA";
  const BASE = esCompras ? API.compras : API.logistica;

  const [producto, setProducto] = useState(null);
  const [almacenes, setAlmacenes] = useState([]);
  const [precio, setPrecio] = useState(movimiento.precio ?? "");

  const [cantidadReal, setCantidadReal] = useState(
    movimiento.cantidad_real ??
      movimiento.cantidad_solicitada ??
      movimiento.cantidad ??
      1
  );

  const [almacenId, setAlmacenId] = useState("");
  const [almacenNuevo, setAlmacenNuevo] = useState("");

  const [fechaLogistica, setFechaLogistica] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [numeroOrden, setNumeroOrden] = useState(movimiento.numero_orden || "");
  const [opVinculada, setOpVinculada] = useState(movimiento.op_vinculada || "");
  const [observaciones, setObservaciones] = useState(
    movimiento.estado === "RECHAZADO_LOGISTICA"
      ? movimiento.observaciones_compras || ""
      : ""
  );

  const [evidenciaImagenes, setEvidenciaImagenes] = useState([]);
  const evidenciaInputRef = useRef(null);
  const [errorEvidencia, setErrorEvidencia] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const tipo = (movimiento.tipo_movimiento || "").toUpperCase();
  const esSalida = tipo === "SALIDA";
  const esCorreccion = movimiento.estado === "RECHAZADO_CONTABILIDAD";

  // Previews de evidencia
  const previews = useMemo(
    () => evidenciaImagenes.map((f) => URL.createObjectURL(f)),
    [evidenciaImagenes]
  );
  useEffect(() => {
    return () => previews.forEach((u) => URL.revokeObjectURL(u));
  }, [previews]);

  // --------------------------------------------------
  // Cargar producto + almacenes válidos
  // --------------------------------------------------
  useEffect(() => {
    if (!movimiento?.id) return;

    if (!movimiento.producto_id) {
      setError("Movimiento inválido: falta producto interno");
      return;
    }

    if (!movimiento.empresa_id) {
      setError("Movimiento inválido: falta empresa interna");
      return;
    }

    api
      .get(`${BASE}/productos/${movimiento.producto_id}`)
      .then((res) => setProducto(res.data.producto))
      .catch(() => setProducto(null));

    api
      .get(`${BASE}/almacenes-para-movimiento`, {
        params: {
          productoId: movimiento.producto_id,
          empresaId: movimiento.empresa_id,
          fabricanteId: movimiento.fabricante_id || null,
          tipoMovimiento: tipo,
          almacenSolicitadoId: movimiento.almacen_id || null,
        },
      })
      .then((res) => {
        const lista = res.data.almacenes || [];
        setAlmacenes(lista);

        if (res.data.preseleccion) {
          setAlmacenId(String(res.data.preseleccion));
        } else if (lista.length === 1) {
          setAlmacenId(String(lista[0].id));
        }
      })
      .catch((err) => {
        console.error("ERROR cargando almacenes:", err);
        setAlmacenes([]);
      });
  }, [movimiento]);

  // --------------------------------------------------
  // Validar stock si es salida
  // --------------------------------------------------
  useEffect(() => {
    if (!esSalida || esCorreccion || !almacenId || !cantidadReal) return;

    api
      .get(`${BASE}/validar-stock-disponible`, {
        params: {
          productoId: movimiento.producto_id,
          empresaId: movimiento.empresa_id,
          almacenId,
          fabricanteId: movimiento.fabricante_id || null,
        },
      })
      .then((res) => {
        if (!res.data.cantidad) {
          setError(
            "No existe stock para este producto en este almacén, empresa y fabricante."
          );
        } else if (res.data.cantidad < cantidadReal) {
          setError(`Stock insuficiente. Disponible: ${res.data.cantidad}.`);
        } else {
          setError(null);
        }
      })
      .catch(() => setError("Error validando stock"));
  }, [cantidadReal, almacenId, movimiento, esSalida, esCorreccion]);

  // Limpiar error al editar (sin borrar el error de IDs faltantes)
  useEffect(() => {
    if (movimiento.producto_id && movimiento.empresa_id) setError(null);
  }, [cantidadReal, almacenId, almacenNuevo, observaciones, fechaLogistica]);

  // --------------------------------------------------
  // Confirmar validación
  // --------------------------------------------------
  const confirmar = async () => {
    if (!cantidadReal || cantidadReal <= 0) {
      setError("Debe ingresar una cantidad válida");
      return;
    }

    if (!esCorreccion && !esSalida && !almacenId && !almacenNuevo) {
      setError("Debe seleccionar o crear un almacén");
      return;
    }

    if (!esCorreccion && esSalida && !almacenId) {
      setError("Movimiento inválido: sin almacén origen");
      return;
    }

    if (esCorreccion && !observaciones.trim()) {
      setError("Debe explicar qué se corrigió");
      return;
    }

    // ✏️ CORRECCIÓN DE COMPRAS (RECHAZADO_LOGISTICA -> PENDIENTE_LOGISTICA)
    if (esCompras) {
      try {
        setLoading(true);
        setError(null);

        await api.post(`${BASE}/movimientos/${movimiento.id}/corregir`, {
          cantidad: cantidadReal,
          precio: esSalida ? null : precio,
          almacen_id: esSalida ? null : almacenId || null,
          almacen_nuevo: esSalida ? null : almacenNuevo || null,
          numero_orden: numeroOrden,
          op_vinculada: opVinculada,
          observaciones,
        });

        onSuccess();
      } catch (e) {
        setError(e.response?.data?.error || "Error corrigiendo movimiento");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (evidenciaImagenes.length === 0) {
      setErrorEvidencia(true);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const formData = new FormData();
      formData.append("cantidad_real", cantidadReal);
      if (!esSalida && almacenId) formData.append("almacen_id", almacenId);
      if (almacenNuevo) formData.append("almacen_nuevo", almacenNuevo);
      formData.append("fecha_validacion_logistica", fechaLogistica);

      if (numeroOrden) formData.append("numero_orden", numeroOrden);
      if (opVinculada) formData.append("op_vinculada", opVinculada);
      if (observaciones) formData.append("observaciones", observaciones);
      evidenciaImagenes.forEach((img) => formData.append("imagenes", img));

      await api.post(
        `/api/logistica/movimientos/${movimiento.id}/validar`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      onSuccess();
    } catch (e) {
      setError(e.response?.data?.error || "Error validando movimiento");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "almacen_id") {
      setAlmacenId(value);
      setAlmacenNuevo("");
    }
    if (name === "almacen_nuevo") {
      setAlmacenNuevo(value);
      setAlmacenId("");
    }
  };

  const handleEvidenciaChange = (e) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setEvidenciaImagenes(files);
      if (files.length > 0) setErrorEvidencia(false);
    }
  };

  const anularEvidencias = () => {
    setEvidenciaImagenes([]);
    if (evidenciaInputRef.current) evidenciaInputRef.current.value = "";
  };

  const isFormValid = () => {
    if (!cantidadReal || cantidadReal <= 0) return false;
    if (esCorreccion) return !!observaciones.trim();
    if (!esSalida && !almacenId && !almacenNuevo) return false;
    if (esSalida && (!almacenId || error)) return false;
    return true;
  };

  const p = producto || {};

  return createPortal(
    <div className="mov-modal-backdrop">
      <div className="mov-modal large verde">
        <h2>
          <span className="vl-title-icon" aria-hidden="true">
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
          {esCompras
            ? "Corrección de compras (rechazo de logística)"
            : esCorreccion
              ? "Corrección de logística (rechazo de contabilidad)"
              : "Validación logística"}
        </h2>

        <div className="mov-modal-body">
          {/* ========== FILA SUPERIOR: 2 CONTENEDORES VERTICALES ========== */}
          <div className="vl-layout">
            {/* CONTENEDOR 1: PRODUCTO */}
            <section className="vl-box vl-box--prod">
              <h4 className="vl-box-title">Producto</h4>

              <div className="mov-product-card">
                <img
                  src={resolveImageUrl(p.imagen)}
                  alt=""
                  onError={(e) => (e.target.style.display = "none")}
                />
                <div>
                  <h3>{p.descripcion || movimiento.producto}</h3>
                  <p>{movimiento.codigo_modelo || movimiento.codigo_producto}</p>
                  <p>
                    {tipo} ·{" "}
                    {movimiento.cantidad_solicitada ?? movimiento.cantidad}{" "}
                    unidades solicitadas
                  </p>
                  <p>
                    Empresa: <strong>{movimiento.empresa}</strong>
                  </p>
                  <p>
                    Almacén solicitado:{" "}
                    <strong>{movimiento.almacen || "—"}</strong>
                  </p>
                  {movimiento.fabricante && (
                    <p>
                      Fabricante: <strong>{movimiento.fabricante}</strong>
                    </p>
                  )}
                  {movimiento.precio != null && (
                    <p>
                      Precio unitario:{" "}
                      <strong>S/ {Number(movimiento.precio).toFixed(2)}</strong>
                    </p>
                  )}
                </div>
              </div>

            {movimiento.observaciones_compras && (
              <div className="mov-info-box compras">
                <strong>Observaciones de compras</strong>
                <div>{movimiento.observaciones_compras}</div>
              </div>
            )}

            {esCorreccion && (
              <div className="mov-info-box" style={{ borderColor: "#fecaca", background: "#fef2f2" }}>
                <strong style={{ color: "#b91c1c" }}>Motivo del rechazo (contabilidad)</strong>
                <div>{movimiento.motivo_contabilidad || "-"}</div>
                {movimiento.usuario_contabilidad && (
                  <small>Rechazado por: {movimiento.usuario_contabilidad}</small>
                )}
              </div>
            )}

            {movimiento.estado === "RECHAZADO_LOGISTICA" && movimiento.motivo_rechazo && (
              <div className="mov-info-box" style={{ borderColor: "#fecaca", background: "#fef2f2" }}>
                <strong style={{ color: "#b91c1c" }}>Motivo del rechazo</strong>
                <div>{movimiento.motivo_rechazo}</div>
              </div>
            )}

            </section>

            {/* CONTENEDOR 2: DATOS DE VALIDACIÓN */}
            <section className="vl-box vl-box--form">
              <h4 className="vl-box-title">Datos de validación</h4>

              <div className="mov-info-grid">
                <div className="full">
                  <label>{esCompras ? "Cantidad *" : "Cantidad real *"}</label>
                  <input
                    type="number"
                    min={1}
                    value={cantidadReal}
                    onChange={(e) => setCantidadReal(Number(e.target.value))}
                    disabled={esCorreccion}
                  />
                </div>

                {esCompras && !esSalida && (
                  <div className="full">
                    <label>Precio unitario (S/)</label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={precio}
                      onChange={(e) => setPrecio(e.target.value)}
                    />
                  </div>
                )}

                {esSalida || esCorreccion ? (
                  <div className="full">
                    <label>{esSalida ? "Almacén origen *" : "Almacén"}</label>
                    <input
                      value={
                        esCorreccion
                          ? movimiento.almacen || ""
                          : almacenes[0]?.nombre || movimiento.almacen || ""
                      }
                      disabled
                    />
                  </div>
                ) : (
                  <SelectOrInput
                    label="Almacén destino *"
                    nameId="almacen_id"
                    nameNuevo="almacen_nuevo"
                    options={almacenes}
                    value={almacenId}
                    valueNuevo={almacenNuevo}
                    onChange={handleChange}
                    placeholder="Seleccione almacén existente"
                    placeholderNuevo="O escriba uno nuevo"
                  />
                )}

                <div style={esCompras ? { display: "none" } : undefined}>
                  <label>
                    {esSalida
                      ? "Fecha real de salida *"
                      : "Fecha real de ingreso *"}
                  </label>
                  <input
                    type="date"
                    value={fechaLogistica}
                    onChange={(e) => setFechaLogistica(e.target.value)}
                  />
                </div>

                <div>
                  <label>Número de orden</label>
                  <input
                    value={numeroOrden}
                    onChange={(e) => setNumeroOrden(e.target.value)}
                    placeholder="Ej: OC-2026-00045"
                  />
                </div>

                <div className="full">
                  <label>OP / Documento relacionado</label>
                  <input
                    value={opVinculada}
                    onChange={(e) => setOpVinculada(e.target.value)}
                    placeholder="Opcional"
                  />
                </div>
                <div className="full">
                  <label>
                    {esCompras ? "Observaciones de compras" : "Observaciones de logística"}
                    {esCorreccion ? " *" : ""}
                  </label>
                  <textarea
                    rows={3}
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    placeholder="Ej: Se recibieron 95 unidades, 5 dañadas por transporte."
                  />
                </div>

                <div className="full" style={esCompras ? { display: "none" } : undefined}>
                  {previews.length > 0 && (
                    <div className="preview-evidencia">
                      {previews.map((src, i) => (
                        <img key={i} src={src} alt="Evidencia" />
                      ))}
                      <button type="button" onClick={anularEvidencias}>
                        X Anular imágenes
                      </button>
                    </div>
                  )}

                  <div className="vl-file">
                    <label>Imagen evidencia *</label>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleEvidenciaChange}
                      ref={evidenciaInputRef}
                    />
                  </div>
                </div>
                {errorEvidencia && evidenciaImagenes.length === 0 && (
                  <div className="full vl-evidencia-error" role="alert">
                    Debe adjuntar al menos una imagen de evidencia
                  </div>
                )}
              </div>
            </section>
          </div>       {/* cierra vl-layout */}
        </div>

        {error && <div className="mov-error" role="alert">{error}</div>}

        <div className="mov-modal-actions">
          <button onClick={onClose}>Cancelar</button>
          <button onClick={confirmar} disabled={loading || !isFormValid()}>
            {loading
              ? "Procesando..."
              : esCompras
                ? "Corregir y reenviar a logística"
                : esCorreccion
                  ? "Corregir y reenviar a contabilidad"
                  : "Confirmar validación"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}