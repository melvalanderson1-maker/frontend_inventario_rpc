
import React, { useEffect, useState, useCallback } from "react";
import { useLocation, useParams, useNavigate, useSearchParams } from "react-router-dom";
import MovimientoEntrada from "../movimientos/MovimientoEntrada";
import MovimientoSalida from "../movimientos/MovimientoSalida";
import api from "../../api/api";
import { resolveImageUrl } from "../../utils/imageUrl";


import TablaPendientes from "../tablaAll/TablaPendientes";
import TablaRechazados from "../tablaAll/TablaRechazados";
import TablaAprobados from "../tablaAll/TablaAprobados";
import TablaHistorial from "../tablaAll/TablaHistorial";

import TablaFinalizadosLogisticaUnico from "../tablaAll/TablaFinalizadosLogisticaUnico";
import TablaCambiosAlmacenPendientes from "../tablaAll/TablaCambiosAlmacenPendientes";

import TablaStockEmpresa from "../tablaAll/TablaStockEmpresa";
import Toast from "../ui/Toast";
import LoadingOverlay from "../../shared/loading/LoadingOverlay";

import { usePermissions } from "../../auth/usePermissions.js";
import Can from "../../auth/Can.jsx";

import "./ProductoDetalle.css";
import useRealtime from "../../hooks/useRealtime";
import CambioAlmacen from "../movimientos/CambioAlmacen.jsx";

const TABS_COMPRAS = [
  { key: "historial", label: "Historial" },
  { key: "stock_empresa", label: "Stock empresa" },
  { key: "aprobados", label: "Aprobados por logística" },
  { key: "rechazados", label: "Rechazados por logística" },
  { key: "finalizados", label: "Aprobados por contabilidad" },
];

const TABS_LOGISTICA = [
  { key: "historial", label: "Historial" },
  { key: "stock_empresa", label: "Stock empresa" },
  { key: "cambios_almacen", label: "Cambio de almacén" },
  { key: "pendientes", label: "Pendientes" },
  { key: "aprobados", label: "Aprobados" },
  { key: "rechazados", label: "Rechazados" },
  { key: "estado_contabilidad", label: "Estado de Contabilidad" },
];

const TABS_CONTABILIDAD = [
  { key: "historial", label: "Historial" },
  { key: "stock_empresa", label: "Stock empresa" },
  { key: "pendientes", label: "Pendientes" },
  { key: "aprobados", label: "Aprobados" },
  { key: "rechazados", label: "Rechazados" },
];

const TABS_VENTAS = [
  { key: "historial", label: "Historial" },
  { key: "stock_empresa", label: "Stock empresa" },
  { key: "cambios_almacen", label: "Cambio de almacén" },
  { key: "validados_logistica", label: "Aprobados por logística" },
  { key: "validados_contabilidad", label: "Aprobados por contabilidad" },
];

const TABS_ADMIN_MAX = [
  { key: "historial", label: "Historial" },
  { key: "stock_empresa", label: "Stock empresa" },
  { key: "cambios_almacen", label: "Cambio de almacén" },
  { key: "logistica", label: "Logística" },
  { key: "contabilidad", label: "Contabilidad" },
];

const TABS_DEFAULT = [
  { key: "historial", label: "Historial" },
  { key: "finalizados", label: "Finalizados" },
  { key: "stock_empresa", label: "Stock empresa" },
  { key: "aprobados", label: "Aprobados" },
  { key: "pendientes", label: "Pendientes" },
  { key: "rechazados", label: "Rechazados" },
  { key: "cambios_almacen", label: "Cambios almacen" },
];

export default function ProductoDetalle() {
  const { apiBase, rol } = usePermissions();


  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [tipo, setTipo] = useState(searchParams.get("tipo") || "todos");
  const [stock, setStock] = useState(searchParams.get("stock") || "todos");
  const [categoria, setCategoria] = useState(searchParams.get("categoria") || "todas");
  const pageLista = searchParams.get("page") || "1";
  const limitLista = searchParams.get("limit") || "20";

  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [producto, setProducto] = useState(null);
  const [varianteActiva, setVarianteActiva] = useState(null);
  const [cambioAlmacen, setCambioAlmacen] = useState(null);
  const tabsDisponibles =
    rol === "ADMIN_COMPRAS"
      ? TABS_COMPRAS
      : rol === "ADMIN_LOGISTICA"
        ? TABS_LOGISTICA
        : rol === "ADMIN_CONTABILIDAD"
          ? TABS_CONTABILIDAD
          : rol === "ADMIN_VENTAS"
            ? TABS_VENTAS
            : rol === "ADMIN_MAX"
              ? TABS_ADMIN_MAX
            : TABS_DEFAULT;

const tabInicial = searchParams.get("tab");

const [tab, setTab] = useState(
  tabsDisponibles.some((t) => t.key === tabInicial)
    ? tabInicial
    : "historial"
);

const [filtro, setFiltro] = useState("");
const [filtroContabilidad, setFiltroContabilidad] = useState("APROBADO_FINAL");
const [subTabCambio, setSubTabCambio] = useState("pendientes");
const [subTabLogistica, setSubTabLogistica] = useState("pendientes");
const [subTabContabilidad, setSubTabContabilidad] = useState("pendientes");

const [toast, setToast] = useState(null);
const [modalMov, setModalMov] = useState(null); // "entrada" | "salida" | null

    // Cambia de tab y lo guarda en la URL (?tab=...) sin perder los otros filtros
  const cambiarTab = (t) => {
    setTab(t);
    const p = new URLSearchParams(searchParams);
    p.set("tab", t);
    setSearchParams(p, { replace: true });
  };

    // Si la URL cambia (por ejemplo, desde una notificación), sincroniza la pestaña
  useEffect(() => {
    const t = searchParams.get("tab");
    if (t && tabsDisponibles.some((x) => x.key === t)) setTab(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.get("tab")]);

  // Selecciona la variante indicada en la URL (?variante=ID)
  useEffect(() => {
    const vId = Number(searchParams.get("variante"));
    if (!vId || !producto?.variantes) return;
    const v = producto.variantes.find((x) => x.id === vId);
    if (v) setVarianteActiva(v);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.get("variante"), producto?.id]);
  
  // Mostrar notificación recibida
  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);

      // Limpiar el state para evitar que se repita
      navigate(`${location.pathname}${location.search}`, { replace: true, state: {} });
    }
  }, [location.state, location.search, navigate, location.pathname]);


  // Obtener información del producto
  const cargarProducto = useCallback(() => {
    return api.get(`${apiBase}/productos/${id}`)
      .then(res => {
        const nuevo = res.data.producto;
        setProducto(nuevo);

        const variantes = nuevo?.variantes || [];
        if (variantes.length > 0) {
          // conserva la variante elegida si sigue existiendo
          setVarianteActiva(prev =>
            variantes.find(v => v.id === prev?.id) || variantes[0]
          );
        } else {
          setVarianteActiva(null);
        }
      })
      .catch(() => setProducto(prev => prev)); // en recarga, no borres lo que ya se ve
  }, [id, apiBase]);

  useEffect(() => {
    setProducto(null); // al cambiar de producto, muestra "Cargando"
    cargarProducto();
  }, [cargarProducto]);

  useRealtime(
    ["productos:cambio", "stock:cambio", "movimientos:cambio"],
    cargarProducto
  );


  const cargando = !producto;
  const base = producto || {};
  const contexto = varianteActiva || base.variantes?.[0] || base;
  const stockTotal = Number(contexto.stock_total) || 0;
  const productoModal = {
    ...base,
    ...contexto,
    descripcion: base.descripcion,
    categoria_nombre: base.categoria_nombre
  };

  return (
    <div className="detalle-container">

      <LoadingOverlay
        show={cargando}
        fullscreen={false}
        title="Cargando detalle producto"
        subtitle="Obteniendo movimientos..."
      />

      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {modalMov === "entrada" && (
        <MovimientoEntrada
          productoId={contexto.id}
          productoInicial={productoModal}  
          onCancelar={() => setModalMov(null)}
          onGuardarFinal={() => {
            setModalMov(null);
            cargarProducto();
          }}
        />
      )}

      {modalMov === "salida" && (
        <MovimientoSalida
          productoId={contexto.id}
          productoInicial={productoModal}  
          onCancelar={() => setModalMov(null)}
          onGuardarFinal={() => {
            setModalMov(null);
            cargarProducto();
          }}
        />
      )}

      {cambioAlmacen && (
        <div className="ca-overlay">
          <CambioAlmacen
            modoModal
            productoId={contexto.id}
            stockOrigen={cambioAlmacen.stockOrigen}
            onCancelar={() => setCambioAlmacen(null)}
            onGuardado={() => {
              setCambioAlmacen(null);
              cargarProducto();
            }}
          />
        </div>
      )}

      {/* HEADER: volver a la izquierda, botones a la derecha (fuera de la tarjeta) */}
      <div className="detalle-header">
        <div className="detalle-header-left">
          <button
            onClick={() =>
              navigate({
                pathname: "/app/productos",
                search: new URLSearchParams({
                  search,
                  tipo,
                  stock,
                  categoria,
                  page: pageLista,
                  limit: limitLista,
                }).toString(),
              })
            }
            className="btn-back"
          >
            ← Volver
          </button>

          <span className="detalle-breadcrumb">
            Productos / <strong>{contexto.codigo || contexto.codigo_modelo}</strong>
          </span>
        </div>

        <div className="detalle-actions">
          <Can permiso="movimientos:entrada">
            <button
              type="button"
              className="btn-accion entrada"
              onClick={() => setModalMov("entrada")}
            >
              + Registrar entrada
            </button>
          </Can>

          <Can permiso="movimientos:salida">
            <button
              type="button"
              className="btn-accion salida"
              onClick={() => setModalMov("salida")}
            >
              − Registrar salida
            </button>
          </Can>
        </div>
      </div>

      {/* BLOQUE SUPERIOR */}
      <div className="detalle-top">

        <div className="detalle-imagen">
          {contexto.imagen ? (
            <img src={resolveImageUrl(contexto.imagen)} alt="" />
          ) : (
            <span>Sin imagen</span>
          )}
        </div>

        <div className="detalle-info">

          <div className="detalle-titulo-row">
            <h2>{contexto.codigo || contexto.codigo_modelo}</h2>
            <span className={`stock-pill ${stockTotal > 0 ? "ok" : "out"}`}>
              <i className="dot" />
              {stockTotal > 0 ? `Stock: ${stockTotal}` : "Sin stock"}
            </span>
          </div>

          <span className="detalle-linea" />

          <p className="detalle-descripcion">{base.descripcion}</p>

          {base.variantes?.length > 0 && (
            <div className="detalle-variante">
              <label>Variante</label>
              <select
                className="input"
                value={varianteActiva?.id}
                onChange={e =>
                  setVarianteActiva(
                    producto.variantes.find(v => v.id === Number(e.target.value))
                  )
                }
              >
                {producto.variantes.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.codigo_modelo}
                  </option>
                ))}
              </select>
            </div>
          )}

        </div>
      </div>

      {/* BLOQUE DE TABLAS */}
      <div className="detalle-tabs">

        <div className="tabs-toolbar">
            <div className="tabs-header">
              {tabsDisponibles.map((t) => (
                <button
                  key={t.key}
                  className={tab === t.key ? "active" : ""}
                  onClick={() => cambiarTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>

          <div className="tabs-search-wrap">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              className="tabs-search"
              placeholder="Buscar por empresa, almacén, OP, documento..."
              value={filtro}
              onChange={e => setFiltro(e.target.value)}
            />
          </div>
        </div>

        <div className="tabla-container">
          {!cargando && (<>

          {tab === "historial" && (
            <TablaHistorial productoId={contexto.id} filtro={filtro} />
          )}

          {tab === "stock_empresa" && (
            <TablaStockEmpresa
              productoId={contexto.id}
              filtro={filtro}
              onCambiarAlmacen={(stockOrigen) =>
                setCambioAlmacen({ stockOrigen })
              }
            />
          )}

          {tab === "aprobados" && rol !== "ADMIN_MAX" && (
              rol === "ADMIN_CONTABILIDAD" ? (
                <TablaFinalizadosLogisticaUnico
                  productoId={contexto.id}
                  filtro={filtro}
                  estados="APROBADO_FINAL"
                />
              ) : (
                <TablaAprobados productoId={contexto.id} filtro={filtro} />
              )
            )}

          {tab === "pendientes" && rol !== "ADMIN_MAX" && (
            rol === "ADMIN_CONTABILIDAD" ? (
              <TablaAprobados productoId={contexto.id} filtro={filtro} />
            ) : (
              <TablaPendientes productoId={contexto.id} filtro={filtro} />
            )
          )}

          {tab === "rechazados" && rol !== "ADMIN_MAX" && (
            rol === "ADMIN_CONTABILIDAD" ? (
              <TablaFinalizadosLogisticaUnico
                productoId={contexto.id}
                filtro={filtro}
                estados="RECHAZADO_CONTABILIDAD"
              />
            ) : (
              <TablaRechazados productoId={contexto.id} filtro={filtro} />
            )
          )}

          {tab === "finalizados" && (
            <TablaFinalizadosLogisticaUnico productoId={contexto.id} filtro={filtro} />
          )}

{tab === "estado_contabilidad" && rol !== "ADMIN_MAX" && (
  <>
    <div className="tabs-header">
      <button
        type="button"
        className={filtroContabilidad === "APROBADO_FINAL" ? "active" : ""}
        onClick={() => setFiltroContabilidad("APROBADO_FINAL")}
      >
        Aprobados por contabilidad
      </button>

      <button
        type="button"
        className={
          filtroContabilidad === "RECHAZADO_CONTABILIDAD" ? "active" : ""
        }
        onClick={() => setFiltroContabilidad("RECHAZADO_CONTABILIDAD")}
      >
        Rechazados por contabilidad
      </button>
    </div>

    <TablaFinalizadosLogisticaUnico
      productoId={contexto.id}
      filtro={filtro}
      estados={filtroContabilidad}
    />
  </>
)}

{rol === "ADMIN_MAX" && tab === "logistica" && (
  <>
    <div className="tabs-header">
      {[
        { key: "pendientes", label: "Pendientes" },
        { key: "aprobados", label: "Aprobados" },
        { key: "rechazados", label: "Rechazados" },
      ].map((item) => (
        <button
          key={item.key}
          type="button"
          className={subTabLogistica === item.key ? "active" : ""}
          onClick={() => setSubTabLogistica(item.key)}
        >
          {item.label}
        </button>
      ))}
    </div>

    {subTabLogistica === "pendientes" && (
      <TablaPendientes
        productoId={contexto.id}
        filtro={filtro}
      />
    )}

    {subTabLogistica === "aprobados" && (
      <TablaAprobados
        productoId={contexto.id}
        filtro={filtro}
      />
    )}

    {subTabLogistica === "rechazados" && (
      <TablaRechazados
        productoId={contexto.id}
        filtro={filtro}
      />
    )}
  </>
)}

{rol === "ADMIN_MAX" && tab === "contabilidad" && (
  <>
    <div className="tabs-header">
      {[
        { key: "pendientes", label: "Pendientes" },
        { key: "aprobados", label: "Aprobados" },
        { key: "rechazados", label: "Rechazados" },
      ].map((item) => (
        <button
          key={item.key}
          type="button"
          className={subTabContabilidad === item.key ? "active" : ""}
          onClick={() => setSubTabContabilidad(item.key)}
        >
          {item.label}
        </button>
      ))}
    </div>

    {subTabContabilidad === "pendientes" && (
      <TablaAprobados
        productoId={contexto.id}
        filtro={filtro}
      />
    )}

    {subTabContabilidad === "aprobados" && (
      <TablaFinalizadosLogisticaUnico
        productoId={contexto.id}
        filtro={filtro}
        estados="APROBADO_FINAL"
      />
    )}

    {subTabContabilidad === "rechazados" && (
      <TablaFinalizadosLogisticaUnico
        productoId={contexto.id}
        filtro={filtro}
        estados="RECHAZADO_CONTABILIDAD"
      />
    )}
  </>
)}

          {tab === "cambios_almacen" && (
            <TablaCambiosAlmacenPendientes
              productoId={contexto.id}
              filtro={filtro}
              modoInicial={
                rol === "ADMIN_VENTAS"
                  ? "validados"
                  : rol === "ADMIN_MAX"
                    ? subTabCambio
                    : "pendientes"
              }
              ocultarFiltros={rol === "ADMIN_VENTAS"}
            />
          )}

          {tab === "validados_logistica" && (
            <TablaAprobados
              productoId={contexto.id}
              filtro={filtro}
            />
          )}

          {tab === "validados_contabilidad" && (
            <TablaFinalizadosLogisticaUnico
              productoId={contexto.id}
              filtro={filtro}
              estados="APROBADO_FINAL"
            />
          )}

          </>)}
        </div>
      </div>

    </div>
  );

}
