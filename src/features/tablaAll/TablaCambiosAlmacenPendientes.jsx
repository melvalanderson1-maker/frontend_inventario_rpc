import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import api from "../../api/api";
import { usePermissions } from "../../auth/usePermissions.js";
import Toast from "../ui/Toast";
import ModalValidarCambioAlmacen from "./modales/ModalValidarCambioAlmacen";
import ModalRechazarCambioAlmacen from "./modales/ModalRechazarCambioAlmacen";
import TablaBase, { FechaDoble, BadgeEstado } from "./TablaBase";
import useRealtime from "../../hooks/useRealtime";

const ESTADOS = {
  pendientes: "PENDIENTE_SALIDA,PENDIENTE_INGRESO",
  validados: "VALIDADO_LOGISTICA,VALIDADO_CONTABILIDAD,COMPLETADO",
  rechazados: "RECHAZADO",
  todos: "PENDIENTE_SALIDA,PENDIENTE_INGRESO,VALIDADO_LOGISTICA,VALIDADO_CONTABILIDAD",
};

const FILTROS = [
  { key: "pendientes", label: "Pendientes", tono: "amarillo" },
  { key: "validados", label: "Validados", tono: "verde" },
  { key: "rechazados", label: "Rechazados", tono: "rojo" },
];

const tonoCambio = (r) => {
  const e = (r.estado || "").toLowerCase();
  if (e.includes("salida") || e.includes("rechazado")) return "salida";
  if (
    e.includes("ingreso") ||
    e.includes("entrada") ||
    e.includes("validado") ||
    e.includes("completado")
  )
    return "entrada";
  return "";
};

const Pila = ({ empresa, almacen, fabricante }) => (
  <div className="tm-pila">
    <strong>{empresa || "-"}</strong>
    <span>{almacen || "-"}</span>
    {fabricante && <span>{fabricante}</span>}
  </div>
);

export default function TablaCambiosAlmacenPendientes({
  filtro = "",
  productoId,
  onLoadingChange,
  modoInicial = "pendientes",
  ocultarFiltros = false,
}) {
  const { apiBase, apiFlujo } = usePermissions();
  const [rows, setRows] = useState([]);
  const [modo, setModo] = useState(modoInicial); // pendientes | todos
  const [loading, setLoading] = useState(false);

  const global = !productoId;
  const puedeGestionar = !!apiFlujo?.includes("logistica") && !global;

  const [cambioSeleccionado, setCambioSeleccionado] = useState(null);
  const [rechazoId, setRechazoId] = useState(null);
  const [motivo, setMotivo] = useState("");
  const [procesando, setProcesando] = useState(false);

  const [toast, setToast] = useState(null);

  const cargar = (silencioso = false) => {
    if (silencioso !== true) setLoading(true);
    api
      .get(`${apiBase}/cambios-almacen/todos`, { params: { estados: ESTADOS[modo] } })
      .then((res) => setRows(res.data || []))
      .catch((err) => {
        console.error("❌ Error cargando cambios almacén:", err);
        if (silencioso !== true) setRows([]);
      })
      .finally(() => setLoading(false));
  };

useEffect(() => {
  setModo(modoInicial);
}, [modoInicial]);

useEffect(() => {
  cargar();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [modo, apiBase]);

  useRealtime(["cambios_almacen:cambio", "stock:cambio"], () => cargar(true));

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  useEffect(() => {
    return () => onLoadingChange?.(false);
  }, [onLoadingChange]);

  const confirmarRechazo = async () => {
    if (!motivo.trim()) return;
    try {
      setProcesando(true);
      await api.post(`${apiFlujo}/cambios-almacen/${rechazoId}/rechazar`, { observaciones: motivo });
      setRows((r) => r.filter((x) => x.id !== rechazoId));
      setToast({ type: "success", message: " Cambio rechazado correctamente" });
      setTimeout(() => setToast(null), 3000);
    } catch (e) {
      setToast({ type: "error", message: e.response?.data?.error || " Error rechazando cambio" });
      setTimeout(() => setToast(null), 4000);
    } finally {
      setRechazoId(null);
      setMotivo("");
      setProcesando(false);
    }
  };

  const rowsFiltrados = useMemo(() => {
    const texto = filtro.toLowerCase().trim();
    const base = productoId
      ? rows.filter((r) => String(r.producto_id) === String(productoId))
      : rows;
    if (!texto) return base;

    return base.filter((r) =>
      [
        r.producto, r.codigo_producto, r.codigo_modelo,
        r.empresa_origen, r.empresa_destino,
        r.almacen_origen, r.almacen_destino,
        r.fabricante_origen, r.fabricante_destino,
        r.estado,
      ]
        .filter(Boolean)
        .some((campo) => campo.toString().toLowerCase().includes(texto))
    );
  }, [rows, filtro, productoId]);

  const columnas = [
    {
      label: "Producto",
      render: (r) => (
        <span className="tm-producto">{r.codigo_producto || "-"}</span>
      ),
    },
    {
      label: "Origen",
      render: (r) => (
        <Pila empresa={r.empresa_origen} almacen={r.almacen_origen} fabricante={r.fabricante_origen} />
      ),
    },
    {
      label: "Destino",
      render: (r) => (
        <Pila empresa={r.empresa_destino} almacen={r.almacen_destino} fabricante={r.fabricante_destino} />
      ),
    },
    { label: "Stock", num: true, render: (r) => r.cantidad_disponible },
    { label: "Cantidad", num: true, render: (r) => r.cantidad },
    { label: "Fecha", render: (r) => <FechaDoble fecha={r.created_at} /> },
    { label: "Estado", render: (r) => <BadgeEstado estado={r.estado} /> },
    puedeGestionar && {
      label: "Acciones",
      full: true,
      render: (r) => {
        if (r.estado === "PENDIENTE_SALIDA") {
          return (
            <div className="tm-acciones">
              <button
                className="tm-btn-validar"
                disabled={procesando}
                onClick={() => setCambioSeleccionado(r)}
              >
                Validar
              </button>
              <button
                className="tm-btn-rechazar"
                disabled={procesando}
                onClick={() => setRechazoId(r.id)}
              >
                Rechazar
              </button>
            </div>
          );
        }
        if (r.estado === "RECHAZADO") {
          return (
            <div className="tm-acciones">
              <button
                className="tm-btn-validar"
                disabled={procesando}
                onClick={() => setCambioSeleccionado(r)}
              >
                Corregir
              </button>
            </div>
          );
        }
        return "-";
      },
    },
    global && {
      label: "Acción",
      render: (r) => (
        <Link
          to={`/app/producto/${r.producto_id}?tab=cambios_almacen`}
          className="tm-btn-ir"
        >
          Ir →
        </Link>
      ),
    },
  ].filter(Boolean);

  return (
    <TablaBase
      columnas={columnas}
      rows={rowsFiltrados}
      rowTono={tonoCambio}
      loading={loading}
      mostrarCargando={!onLoadingChange}
      vacio="No se encontraron resultados"
      chips={
        ocultarFiltros
          ? []
          : FILTROS.map((f) => ({
              ...f,
              count: f.key === modo && !loading ? rowsFiltrados.length : undefined,
            }))
      }
      chipActivo={modo}
      onChip={setModo}
    >
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {cambioSeleccionado && (
        <ModalValidarCambioAlmacen
          cambio={cambioSeleccionado}
          onClose={() => setCambioSeleccionado(null)}
          onSuccess={cargar}
        />
      )}

      {rechazoId && (
        <ModalRechazarCambioAlmacen
          motivo={motivo}
          onChangeMotivo={setMotivo}
          procesando={procesando}
          onCancel={() => {
            setRechazoId(null);
            setMotivo("");
          }}
          onConfirm={confirmarRechazo}
        />
      )}
    
    </TablaBase>
  );
}