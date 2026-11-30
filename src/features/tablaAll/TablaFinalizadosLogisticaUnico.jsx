import React, { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import useMovimientos from "./useMovimientos";
import { usePermissions } from "../../auth/usePermissions.js";
import ModalMovimientoDetalle from "./modales/ModalMovimientoDetalle";
import ModalValidarMovimiento from "./modales/ModalValidarMovimiento";
import TablaBase, { FechaDoble, BadgeEstado } from "./TablaBase";
import { getRowClass, formatPrecio } from "./tablaUtils";

const ESTADOS = "APROBADO_FINAL,RECHAZADO_CONTABILIDAD";

const tonoMovimiento = (r) => getRowClass(r.tipo_movimiento)?.replace("row-", "") || "";

export default function TablaFinalizadosLogisticaUnico({
  filtro = "",
  productoId: productoIdProp,
  onLoadingChange,
  estados = ESTADOS,
}) {
  const params = useParams();
  const { apiBase, can, rol } = usePermissions();
  const esLogisticaRechazos =
    rol === "ADMIN_LOGISTICA" && estados === "RECHAZADO_CONTABILIDAD";
  const puedeCorregir =
    esLogisticaRechazos && can("movimientos:corregir_contabilidad");
  const [movCorregir, setMovCorregir] = useState(null);
  const productoId = productoIdProp || params.productoId || null;

  const [modalMovimiento, setModalMovimiento] = useState(null);

  const { rows, loading, recargar } = useMovimientos({
    productoId,
    estadosProducto: estados,
    estadosGlobal: estados,
  });

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  useEffect(() => {
    return () => onLoadingChange?.(false);
  }, [onLoadingChange]);

  const rowsFiltrados = useMemo(() => {
    // Logística no ve los derivados a Compras
    const base = esLogisticaRechazos
      ? rows.filter((r) => r.devuelto_a !== "COMPRAS")
      : rows;

    const texto = filtro.toLowerCase().trim();
    if (!texto) return base;

    return base.filter((r) =>
      [
        r.tipo_movimiento, r.op_vinculada, r.fabricante, r.precio, r.cantidad,
        r.empresa, r.almacen, r.estado, r.fecha_creacion, r.fecha_validacion_logistica,
        r.producto_codigo, r.codigo_modelo, r.producto_descripcion,
      ]
        .filter(Boolean)
        .some((campo) => campo.toString().toLowerCase().includes(texto))
    );
  }, [rows, filtro, esLogisticaRechazos]);


const columnas = [
  {
    label: "Producto",
    full: true,
    render: (r) => (
      <span className="tm-producto">
        {r.producto_codigo || r.codigo_producto || "-"}
        {r.codigo_modelo && ` · ${r.codigo_modelo}`}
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
  { label: "Costo", num: true, render: (r) => formatPrecio(r.precio) },
  { label: "Cant", num: true, render: (r) => r.cantidad },
  { label: "Empresa", render: (r) => r.empresa || "-" },
  {
    label: "F. Registro",
    render: (r) => <FechaDoble fecha={r.fecha_creacion} />,
  },
  { label: "Almacén", render: (r) => r.almacen || "-" },
  {
    label: "F. Validación",
    render: (r) => <FechaDoble fecha={r.fecha_validacion_logistica} />,
  },
  {
    label: "Estado",
    render: (r) => <BadgeEstado estado={r.estado} />,
  },
  {
    label: "Acciones",
    full: true,
    render: (r) => (
      <div className="tm-acciones">
        <button
          type="button"
          className="tm-btn-ir"
          onClick={() => setModalMovimiento(r.id)}
        >
          Detalle
        </button>

        {puedeCorregir && (
          <button
            type="button"
            className="tm-btn-validar"
            onClick={() => setMovCorregir(r)}
          >
            Corregir
          </button>
        )}
      </div>
    ),
  },
].filter(Boolean);


  return (
    <TablaBase
      
      columnas={columnas}
      rows={rowsFiltrados}
      rowTono={tonoMovimiento}
      loading={loading}
      mostrarCargando={!onLoadingChange}
      vacio="No se encontraron resultados"
    >
      {modalMovimiento && (
        <ModalMovimientoDetalle
          movimientoId={modalMovimiento}
          onClose={() => setModalMovimiento(null)}
          soloLectura
        />
      )}

      {movCorregir && (
        <ModalValidarMovimiento
          movimiento={movCorregir}
          onClose={() => setMovCorregir(null)}
          onSuccess={() => {
            setMovCorregir(null);
            recargar();
          }}
        />
      )}
    </TablaBase>
  );
}