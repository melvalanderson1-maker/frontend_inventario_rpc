import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { usePermissions } from "../../auth/usePermissions.js";
import useMovimientos from "./useMovimientos";
import ModalTexto from "./modales/ModalTexto";
import ModalValidarMovimiento from "./modales/ModalValidarMovimiento";
import ModalRechazarMovimiento from "./modales/ModalRechazarMovimiento";
import TablaBase, { FechaDoble, BadgeEstado } from "./TablaBase";
import {
  formatPrecio,
  getRowClass,
  costoMovimiento,
  filtrarRows,
  linkProducto,
} from "./tablaUtils";

const tonoMovimiento = (r) => getRowClass(r.tipo_movimiento)?.replace("row-", "") || "";

const Texto = ({ valor, onOpen }) =>
  valor ? (
    <button type="button" className="tm-texto" title={valor} onClick={() => onOpen(valor)}>
      {valor}
    </button>
  ) : (
    <span className="tm-vacio">-</span>
  );

export default function TablaPendientes({ productoId, filtro = "", onLoadingChange }) {
  const global = !productoId;

  // ---- Permisos ----
  const { can } = usePermissions();
  const puedeGestionar = can("movimientos:aprobar_logistica");

  // ---- Estado ----
  const [modalTexto, setModalTexto] = useState(null);
  const [movSeleccionado, setMovSeleccionado] = useState(null);
  const [showValidar, setShowValidar] = useState(false);
  const [showRechazar, setShowRechazar] = useState(false);

  const { rows, loading, recargar } = useMovimientos({
    productoId,
    estadosProducto: "PENDIENTE_LOGISTICA",
    estadosGlobal: "PENDIENTE_LOGISTICA",
  });

  React.useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  React.useEffect(() => {
    return () => onLoadingChange?.(false);
  }, [onLoadingChange]);

  const rowsFiltrados = useMemo(() => filtrarRows(rows, filtro), [rows, filtro]);

  // ---- Acciones ----
  const abrirValidar = (mov) => {
    if (!mov?.producto_id || !mov?.empresa_id) {
      alert("Este movimiento no tiene IDs internos completos");
      return;
    }
    setMovSeleccionado(mov);
    setShowValidar(true);
  };

  const abrirRechazar = (mov) => {
    setMovSeleccionado(mov);
    setShowRechazar(true);
  };

  const onProcesado = () => {
    setShowValidar(false);
    setShowRechazar(false);
    setMovSeleccionado(null);
    recargar?.();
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
    { label: "Costo", num: true, render: (r) => formatPrecio(costoMovimiento(r)) },
    { label: "Cantidad", num: true, render: (r) => r.cantidad },
    { label: "Empresa", render: (r) => r.empresa || "-" },
    {
      label: "Obs Compras",
      full: true,
      render: (r) => <Texto valor={r.observaciones_compras} onOpen={setModalTexto} />,
    },
    { label: "F Registro", render: (r) => <FechaDoble fecha={r.fecha_creacion} /> },
    { label: "Estado", render: (r) => <BadgeEstado estado={r.estado} /> },
    puedeGestionar && {
      label: "Acciones",
      full: true,
      render: (r) =>
        r.estado === "PENDIENTE_LOGISTICA" ? (
          <div className="tm-acciones">
            <button type="button" className="tm-btn-validar" onClick={() => abrirValidar(r)}>
              Validar
            </button>
            <button type="button" className="tm-btn-rechazar" onClick={() => abrirRechazar(r)}>
              Rechazar
            </button>
          </div>
        ) : (
          "-"
        ),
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
    >
      <ModalTexto texto={modalTexto} onClose={() => setModalTexto(null)} />

      {showValidar && movSeleccionado && (
        <ModalValidarMovimiento
          movimiento={movSeleccionado}
          onClose={() => setShowValidar(false)}
          onSuccess={onProcesado}
        />
      )}

      {showRechazar && movSeleccionado && (
        <ModalRechazarMovimiento
          movimiento={movSeleccionado}
          onClose={() => setShowRechazar(false)}
          onSuccess={onProcesado}
        />
      )}
    </TablaBase>
  );
}