import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import useMovimientos from "./useMovimientos";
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

const ESTADOS_PRODUCTO =
  "PENDIENTE_LOGISTICA,VALIDADO_LOGISTICA,RECHAZADO_LOGISTICA,APROBADO_FINAL,RECHAZADO_CONTABILIDAD";
const ESTADOS_COMPRAS = "PENDIENTE_LOGISTICA,VALIDADO_LOGISTICA,RECHAZADO_LOGISTICA";
const ESTADOS_TODOS =
  "PENDIENTE_LOGISTICA,VALIDADO_LOGISTICA,RECHAZADO_LOGISTICA,APROBADO_FINAL,RECHAZADO_CONTABILIDAD,PENDIENTE_CONTABILIDAD";

// "row-entrada" -> "entrada" (lo que lee data-tono en el CSS)
const tonoMovimiento = (r) => getRowClass(r.tipo_movimiento)?.replace("row-", "") || "";

export default function TablaHistorial({ productoId, filtro = "", onLoadingChange }) {
  const global = !productoId;
  const [modo, setModo] = useState("compras"); // solo en modo global

  const { rows, loading } = useMovimientos({
    productoId,
    estadosProducto: ESTADOS_PRODUCTO,
    estadosGlobal: modo === "todos" ? ESTADOS_TODOS : ESTADOS_COMPRAS,
  });

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  useEffect(() => {
    return () => onLoadingChange?.(false);
  }, [onLoadingChange]);

  const rowsFiltrados = useMemo(() => filtrarRows(rows, filtro), [rows, filtro]);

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
    { label: "Fabricante", render: (r) => r.fabricante || "-" },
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
      render: (r) => formatPrecio(r.costo_promedio_resultante),
    },
    { label: "Stock", num: true, render: (r) => r.stock_resultante ?? "-" },
    { label: "Valorizado", num: true, render: (r) => <strong>{valorizado(r)}</strong> },
    { label: "Empresa", render: (r) => r.empresa || "-" },
    { label: "F. Registro", render: (r) => <FechaDoble fecha={r.fecha_creacion} /> },
    { label: "Almacén", render: (r) => r.almacen || "-" },
    { label: "F. Validación", render: (r) => <FechaDoble fecha={r.fecha_validacion_logistica} /> },
    { label: "Estado", render: (r) => <BadgeEstado estado={r.estado} /> },
    {
      label: "Acción",
      global: true,
      render: (r) => (
        <Link to={linkProducto(r)} className="tm-btn-ir">
          Ir →
        </Link>
      ),
    },
  ].filter((c) => global || !c.global);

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
            onClick={() => setModo((m) => (m === "compras" ? "todos" : "compras"))}
          >
            {modo === "todos" ? "Solo compras" : "Listar todo"}
          </button>
        )
      }
    />
  );
}