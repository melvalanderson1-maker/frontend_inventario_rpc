import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import { usePermissions } from "../../auth/usePermissions.js";
import TablaBase, { FechaDoble } from "./TablaBase";
import useRealtime from "../../hooks/useRealtime";

/* ===== Paleta por empresa (se mantiene igual) ===== */
const ERP_PASTEL_COLORS = [
  "#e8f0fe", "#f3e8ff", "#ecfdf3", "#fff7ed", "#fef2f2",
  "#fdf4ff", "#eff6ff", "#f0fdfa", "#fffbeb", "#f1f5f9",
  "#ecfeff", "#f7fee7", "#fff1f2", "#eef2ff", "#fefce8",
];
const empresaColorCache = new Map();

function getEmpresaColor(nombre = "") {
  if (empresaColorCache.has(nombre)) return empresaColorCache.get(nombre);
  let hash = 0;
  for (let i = 0; i < nombre.length; i++) {
    hash = nombre.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = ERP_PASTEL_COLORS[Math.abs(hash) % ERP_PASTEL_COLORS.length];
  empresaColorCache.set(nombre, color);
  return color;
}

const formatPrecio = (p) =>
  p === null || p === undefined ? "-" : `S/ ${Number(p).toFixed(2)}`;
const formatPrecio4 = (p) =>
  p === null || p === undefined ? "-" : Number(p).toFixed(4);

export default function TablaStockEmpresa({ productoId, varianteId, filtro = "" }) {
  const idProducto = varianteId || productoId;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { can, apiBase } = usePermissions();
  const puedeCambiar = can("stock:modificar_empresa");

  const irCambioAlmacen = (r) =>
    navigate(`/app/cambio-almacen/${idProducto}`, { state: { stockOrigen: r } });

  const cargar = useCallback(
    (silencioso = false) => {
      if (!idProducto || !apiBase) {
        setRows([]);
        return;
      }
      if (silencioso !== true) setLoading(true);
      api
        .get("/api/compras/stock-empresa", { params: { productoId: idProducto } })
        .then((res) => setRows(res.data || []))
        .catch(() => {
          if (silencioso !== true) setRows([]);
        })
        .finally(() => setLoading(false));
    },
    [idProducto, apiBase]
  );

  useEffect(() => {
    cargar();
  }, [cargar]);

  useRealtime(["stock:cambio", "movimientos:cambio"], () => cargar(true));

  const rowsFiltrados = useMemo(() => {
    const texto = filtro.toLowerCase().trim();
    if (!texto) return rows;
    return rows.filter((r) =>
      [r.empresa, r.almacen, r.fabricante, r.cantidad, r.costo_promedio, r.valor_stock, r.updated_at]
        .filter(Boolean)
        .some((c) => c.toString().toLowerCase().includes(texto))
    );
  }, [rows, filtro]);

  const columnas = [
    { label: "Empresa", render: (r) => <span className="tm-strong">{r.empresa}</span> },
    { label: "Almacén", render: (r) => r.almacen || "-" },
    { label: "Fabricante", render: (r) => r.fabricante || "-" },
    { label: "Stock", num: true, render: (r) => r.cantidad },
    {
      label: "C. Unitario",
      num: true,
      render: (r) => (
        <>
          {formatPrecio(r.costo_promedio)}
          <span className="tm-mini">({formatPrecio4(r.costo_promedio)})</span>
        </>
      ),
    },
    {
      label: "Saldo",
      num: true,
      render: (r) => (
        <span className="tm-strong">
          {formatPrecio(Number(r.cantidad) * Number(r.costo_promedio))}
        </span>
      ),
    },
    { label: "Últ. actualización", render: (r) => <FechaDoble fecha={r.updated_at} /> },
    ...(puedeCambiar
      ? [{
          label: "Acción",
          render: (r) => (
            <button
              type="button"
              className="tm-btn-ir"
              disabled={Number(r.cantidad) <= 0}
              onClick={() => irCambioAlmacen(r)}
            >
              Cambiar almacén
            </button>
          ),
        }]
      : []),
  ];

  return (
    <TablaBase
      columnas={columnas}
      rows={rowsFiltrados}
      loading={loading}
      mostrarCargando
      vacio="No se encontraron resultados"
      rowKey={(r) => `${r.empresa}-${r.almacen}-${r.fabricante || "x"}-${r.updated_at || ""}`}
      rowStyle={(r) => ({ "--bg": getEmpresaColor(r.empresa), "--bar": "rgba(17,24,39,.25)" })}
    />
  );
}