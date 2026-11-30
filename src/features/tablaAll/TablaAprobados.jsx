import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/api";
import { usePermissions } from "../../auth/usePermissions.js";
import useMovimientos from "./useMovimientos";
import ModalMovimientoDetalle from "./modales/ModalMovimientoDetalle";
import ModalTexto from "./modales/ModalTexto";
import TablaBase, { FechaDoble, BadgeEstado } from "./TablaBase";
import {
  formatPrecio,
  formatPrecio4,
  getRowClass,
  costoMovimiento,
  valorizado,
  filtrarRows,
  linkProducto,
} from "./tablaUtils";


const tonoMovimiento = (r) => getRowClass(r.tipo_movimiento)?.replace("row-", "") || "";

const parseImagenes = (valor) => {
  if (!valor) return [];
  try {
    const imgs = typeof valor === "string" ? JSON.parse(valor) : valor;
    return Array.isArray(imgs) ? imgs : [];
  } catch {
    return [];
  }
};

const Texto = ({ valor, onOpen }) =>
  valor ? (
    <button type="button" className="tm-texto" title={valor} onClick={() => onOpen(valor)}>
      {valor}
    </button>
  ) : (
    <span className="tm-vacio">-</span>
  );


export default function TablaAprobados({ productoId, filtro = "", onLoadingChange }) {
  const global = !productoId;
  const [modo, setModo] = useState("aprobados"); // solo en modo global
  const [modalTexto, setModalTexto] = useState(null);

  // ---- Visor de imagen ----
  const [modalImagen, setModalImagen] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState(null);

  // ---- Permisos y acciones de contabilidad ----
  const { rol, apiFlujo } = usePermissions();
  const mostrarAcciones = rol === "ADMIN_CONTABILIDAD" && !!productoId;

  const [detalleId, setDetalleId] = useState(null);
  const [rechazoId, setRechazoId] = useState(null);
  const [motivo, setMotivo] = useState("");
  const [procesando, setProcesando] = useState(false);

  const { rows, loading, recargar } = useMovimientos({
    productoId,
    estadosProducto: "VALIDADO_LOGISTICA",
    estadosGlobal:
      modo === "todos"
        ? "APROBADO_FINAL,RECHAZADO_CONTABILIDAD,RECHAZADO_LOGISTICA"
        : "APROBADO_FINAL",
  });

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  useEffect(() => {
    return () => onLoadingChange?.(false);
  }, [onLoadingChange]);

  const rowsFiltrados = useMemo(() => filtrarRows(rows, filtro), [rows, filtro]);

  // ---- Acciones ----
  const validar = async (id) => {
    if (procesando) return;
    try {
      setProcesando(true);
      await api.post(`${apiFlujo}/movimientos/${id}/validar`);
      recargar();
    } catch (err) {
      alert(err.response?.data?.error || "Error al validar");
    } finally {
      setProcesando(false);
    }
  };

  const confirmarRechazo = async () => {
    if (!motivo.trim()) return alert("Ingrese el motivo del rechazo");
    try {
      setProcesando(true);
      await api.post(`${apiFlujo}/movimientos/${rechazoId}/rechazar`, {
        motivo,
        observaciones: motivo,
      });
      setRechazoId(null);
      setMotivo("");
      recargar();
    } catch (err) {
      alert(err.response?.data?.error || "Error al rechazar");
    } finally {
      setProcesando(false);
    }
  };

  // ---- Visor de imagen ----
  const abrirImagen = (url) => {
    setModalImagen(url);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const manejarZoom = (e) => {
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((z) => Math.min(Math.max(z + delta, 1), 5));
  };

  const iniciarDrag = (e) => {
    e.preventDefault();
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const moverDrag = (e) => {
    if (!dragStart) return;
    setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  // ---- Columnas ----
  const columnas = [
    {
      label: "Producto",
      global: true,
      full: true,
      render: (r) => (
        <span className="tm-producto">
          {r.producto_codigo || "-"}
          {r.codigo_modelo && <small>{r.codigo_modelo}</small>}
        </span>
      ),
    },
    {
      label: "Tipo",
      render: (r) => (
        <span className="tm-tipo" data-tono={tonoMovimiento(r)}>
          {r.tipo_movimiento}
        </span>
      ),
    },
    { label: "OP", render: (r) => r.op_vinculada || "-" },
    { label: "Fabricante", render: (r) => <Texto valor={r.fabricante} onOpen={setModalTexto} /> },
    { label: "C/U", num: true, render: (r) => formatPrecio(costoMovimiento(r)) },
    { label: "Cantidad", num: true, render: (r) => r.cantidad },
    {
      label: "Total",
      num: true,
      render: (r) => formatPrecio(Number(costoMovimiento(r) || 0) * Number(r.cantidad)),
    },
    {
      label: "C. Prom",
      num: true,
      render: (r) => (
        <div className="tm-pila" style={{ alignItems: "flex-end" }}>
          <strong>{formatPrecio(r.costo_promedio_resultante)}</strong>
          <span>({formatPrecio4(r.costo_promedio_resultante)})</span>
        </div>
      ),
    },
    { label: "Stock", num: true, render: (r) => r.stock_resultante ?? "-" },
    { label: "Valorizado", num: true, render: (r) => <strong>{valorizado(r)}</strong> },
    { label: "Empresa", render: (r) => r.empresa || "-" },
    { label: "F Registro", render: (r) => <FechaDoble fecha={r.fecha_creacion} /> },
    {
      label: "Obs Compras",
      full: true,
      render: (r) => <Texto valor={r.observaciones_compras} onOpen={setModalTexto} />,
    },
    {
      label: "Obs Logística",
      full: true,
      render: (r) => <Texto valor={r.observaciones_logistica} onOpen={setModalTexto} />,
    },
    { label: "Almacén", render: (r) => <Texto valor={r.almacen} onOpen={setModalTexto} /> },
    {
      label: "Evidencia",
      full: true,
      render: (r) => {
        const imgs = parseImagenes(r.imagenes);
        if (imgs.length === 0) return "-";
        return (
          <div className="tm-acciones" style={{ gap: 6, flexWrap: "nowrap" }}>
            {imgs.map((img, i) => (
              <img
                key={i}
                src={img.url}
                alt=""
                style={{ width: 40, height: 40, borderRadius: 6, cursor: "pointer", objectFit: "cover" }}
                onClick={() => abrirImagen(img.url)}
              />
            ))}
          </div>
        );
      },
    },
    { label: "F Validación", render: (r) => <FechaDoble fecha={r.fecha_validacion_logistica} /> },
    { label: "Estado", render: (r) => <BadgeEstado estado={r.estado} /> },

    mostrarAcciones && {
      label: "Acciones",
      full: true,
      render: (r) => {
        if (r.estado === "VALIDADO_LOGISTICA") {
          return (
            <div className="tm-acciones">
              <button
                type="button"
                className="tm-btn-validar"
                disabled={procesando}
                onClick={() => setDetalleId(r.id)}
              >
                Validar
              </button>
              <button
                type="button"
                className="tm-btn-rechazar"
                disabled={procesando}
                onClick={() => setRechazoId(r.id)}
              >
                Rechazar
              </button>
            </div>
          );
        }
        if (r.estado === "RECHAZADO_CONTABILIDAD") {
          return (
            <div className="tm-acciones">
              <button
                type="button"
                className="tm-btn-validar"
                disabled={procesando}
                onClick={() => setDetalleId(r.id)}
              >
                Corregir
              </button>
            </div>
          );
        }
        return "-";
      },
    },
    {
      label: "Acción",
      global: true,
      render: (r) => (
        <Link to={linkProducto(r)} className="tm-btn-ir">
          Ir →
        </Link>
      ),
    },
  ].filter((c) => c && (global || !c.global));

  return (
    <TablaBase
      columnas={columnas}
      rows={rowsFiltrados}
      rowTono={tonoMovimiento}
      loading={loading}
      mostrarCargando={!onLoadingChange}

  
      acciones={
        global && (
          <button
            type="button"
            className="tm-btn-toggle"
            onClick={() => setModo((m) => (m === "aprobados" ? "todos" : "aprobados"))}
          >
            {modo === "todos" ? "Solo aprobados" : "Ver todo"}
          </button>
        )
      }
    >
      {modalImagen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
          onClick={() => setModalImagen(null)}
          onMouseMove={moverDrag}
          onMouseUp={() => setDragStart(null)}
        >
          <img
            src={modalImagen}
            alt=""
            onClick={(e) => e.stopPropagation()}
            onWheel={manejarZoom}
            onMouseDown={iniciarDrag}
            style={{
              maxWidth: "80%",
              maxHeight: "80%",
              borderRadius: 10,
              cursor: "grab",
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            }}
          />
        </div>
      )}

      <ModalTexto texto={modalTexto} onClose={() => setModalTexto(null)} />

      {detalleId && (
        <ModalMovimientoDetalle
          movimientoId={detalleId}
          modoValidar
          onClose={() => setDetalleId(null)}
          onSuccess={() => {
            setDetalleId(null);
            recargar();
          }}
        />
      )}

{rechazoId && (
  <div className="mov-modal-backdrop">
    <div className="mov-modal rechazo">
      <div className="mov-modal-title">
        <span className="mov-modal-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </span>
        <h3>Rechazar movimiento</h3>
      </div>

      <div className="mov-modal-body mov-rechazo">
        <p className="rz-aviso">⚠ Esta acción no se puede deshacer</p>
        <div>
          <label>Motivo *</label>
          <textarea
            rows={3}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Escriba el motivo..."
          />
        </div>
      </div>

      <div className="mov-modal-actions">
        <button
          onClick={() => {
            setRechazoId(null);
            setMotivo("");
          }}
        >
          Cancelar
        </button>
        <button
          className="btn-danger"
          onClick={confirmarRechazo}
          disabled={procesando || !motivo.trim()}
        >
          {procesando ? "Procesando..." : "Rechazar"}
        </button>
      </div>
    </div>
  </div>
)}
    </TablaBase>
  );
}