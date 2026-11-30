import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useMovimientos from "./useMovimientos";
import ModalTexto from "./modales/ModalTexto";
import TablaBase, { FechaDoble, BadgeEstado } from "./TablaBase";
import { usePermissions } from "../../auth/usePermissions.js";
import ModalValidarMovimiento from "./modales/ModalValidarMovimiento";
import {
  formatPrecio,
  getRowClass,
  costoMovimiento,
  filtrarRows,
  linkProducto,
} from "./tablaUtils";

const tonoMovimiento = (r) => getRowClass(r.tipo_movimiento)?.replace("row-", "") || "";

const Texto = ({ valor, onOpen, error = false }) =>
  valor ? (
    <button
      type="button"
      className="tm-texto"
      style={error ? { color: "#b91c1c", fontWeight: 500 } : undefined}
      title={valor}
      onClick={() => onOpen(valor)}
    >
      {valor}
    </button>
  ) : (
    <span className="tm-vacio">-</span>
  );

export default function TablaRechazados({ productoId, filtro = "", onLoadingChange }) {
  const global = !productoId;
  const [modalTexto, setModalTexto] = useState(null);

  const { can } = usePermissions();
  const puedeCorregir = can("movimientos:corregir_compras");
  const [movSeleccionado, setMovSeleccionado] = useState(null);

  const { rows, loading, recargar } = useMovimientos({
    productoId,
    estadosProducto: "RECHAZADO_LOGISTICA",
    estadosGlobal: "RECHAZADO_LOGISTICA",
  });

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  useEffect(() => {
    return () => onLoadingChange?.(false);
  }, [onLoadingChange]);

  const rowsFiltrados = useMemo(() => filtrarRows(rows, filtro), [rows, filtro]);

  const abrirCorregir = (mov) => {
    if (!mov?.producto_id || !mov?.empresa_id) {
      alert("Este movimiento no tiene IDs internos completos");
      return;
    }
    setMovSeleccionado(mov);
  };

  const onCorregido = () => {
    setMovSeleccionado(null);
    recargar?.();
  };

  const columnas = [
    {
      label: "Producto",
      global: true,
      full: true,
      render: (r) => (
        <span className="tm-producto">
          {r.producto_codigo || r.codigo_producto || "-"}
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
    { label: "F Registro", render: (r) => <FechaDoble fecha={r.fecha_creacion} /> },
    { label: "Rechazado por", render: (r) => r.usuario_logistica || "-" },
    { label: "Estado", render: (r) => <BadgeEstado estado={r.estado} /> },
    {
      label: "Motivo",
      full: true,
      render: (r) => <Texto valor={r.motivo_rechazo} onOpen={setModalTexto} error />,
    },
    puedeCorregir && !global && {
      label: "Acciones",
      full: true,
      render: (r) =>
        r.estado === "RECHAZADO_LOGISTICA" ? (
          <div className="tm-acciones">
            <button type="button" className="tm-btn-validar" onClick={() => abrirCorregir(r)}>
              Corregir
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

      {movSeleccionado && (
        <ModalValidarMovimiento
          movimiento={movSeleccionado}
          onClose={() => setMovSeleccionado(null)}
          onSuccess={onCorregido}
        />
      )}
    </TablaBase>
  );
}