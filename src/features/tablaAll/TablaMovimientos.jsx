import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useMovimientos from "./useMovimientos";
import { usePermissions } from "../../auth/usePermissions.js";
import ModalTexto from "./modales/ModalTexto";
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

/**
 * Props:
 *  - titulo, filtros [{ key, label, estados, tono }]  (el primero es el activo por defecto)
 *  - productoId (opcional): oculta columnas Producto y Acción
 *  - filtro (opcional): texto de búsqueda externo
 *  - onLoadingChange (opcional): avisa al padre si está cargando
 */
export default function TablaMovimientos({
  titulo,
  filtros,
  productoId,
  filtro = "",
  onLoadingChange,
  logistica = false,
}) {
  const global = !productoId;
  const { rol } = usePermissions();
  const [activo, setActivo] = useState(filtros[0].key);
  const [busqueda, setBusqueda] = useState("");
  const [modalTexto, setModalTexto] = useState(null);

  const filtroActual = filtros.find((f) => f.key === activo) || filtros[0];

  const { rows, loading } = useMovimientos({
    productoId,
    estadosProducto: filtroActual.estados,
    estadosGlobal: filtroActual.estados,
  });

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  useEffect(() => {
    return () => onLoadingChange?.(false);
  }, [onLoadingChange]);

  const rowsFiltrados = useMemo(
    () => filtrarRows(rows, `${filtro} ${busqueda}`.trim()),
    [rows, filtro, busqueda]
  );

  const chips = filtros.map((f) => ({
    key: f.key,
    label: f.label,
    tono: f.tono,
    count: f.key === activo && !loading ? rowsFiltrados.length : undefined,
  }));

  const esLogistica = logistica || /log[ií]stica/i.test(titulo || "");
  const esPendiente = activo === "pendientes";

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
    { label: "Almacén", render: (r) => <Texto valor={r.almacen} onOpen={setModalTexto} /> },
    { label: "Costo", num: true, render: (r) => formatPrecio(costoMovimiento(r)) },
    { label: "Cant", num: true, render: (r) => r.cantidad },
    { label: "Empresa", render: (r) => <Texto valor={r.empresa} onOpen={setModalTexto} /> },
    { label: "F Registro", render: (r) => <FechaDoble fecha={r.fecha_creacion} /> },
    {
      label: "Obs Compras",
      full: true,
      render: (r) => <Texto valor={r.observaciones_compras} onOpen={setModalTexto} />,
    },
    { label: "F Validación",pendLog: true, render: (r) => <FechaDoble fecha={r.fecha_validacion_logistica} /> },
    {
      label: "Obs Logística",
      pendLog: true,
      full: true,
      render: (r) => <Texto valor={r.observaciones_logistica} onOpen={setModalTexto} />,
    },
    { label: "Estado", render: (r) => <BadgeEstado estado={r.estado} /> },
    {
      label: "Acción",
      global: true,
      render: (r) => (
        <Link to={linkProducto(r, rol)} className="tm-btn-ir">
          Ir →
        </Link>
      ),
    },

    ].filter(
    (c) =>
      (global || !c.global) &&
      !(esLogistica && c.ocultaLog) &&
      !(esLogistica && esPendiente && c.pendLog)
  );

  return (
    <TablaBase
      titulo={titulo}
      chips={chips}
      chipActivo={activo}
      onChip={setActivo}
      busqueda={busqueda}
      onBusqueda={setBusqueda}
      columnas={columnas}
      rows={rowsFiltrados}
      rowTono={tonoMovimiento}
      loading={loading}
      mostrarCargando={!onLoadingChange}
    >
      <ModalTexto texto={modalTexto} onClose={() => setModalTexto(null)} />
    </TablaBase>
  );
}