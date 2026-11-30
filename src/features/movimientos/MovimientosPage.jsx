import React, { useEffect, useState } from "react";
import { usePermissions } from "../../auth/usePermissions.js";
import TablaLogistica from "../tablaAll/TablaLogistica";
import TablaContabilidad from "../tablaAll/TablaContabilidad";
import TablaHistorialCompleto from "../tablaAll/TablaHistorialCompleto";
import TablaCambiosAlmacenPendientes from "../tablaAll/TablaCambiosAlmacenPendientes";
import TablaStockCompleto from "../tablaAll/TablaStockCompleto";
import "./MovimientosPage.css";
import LoadingOverlay from "../../shared/loading/LoadingOverlay";

const TABS = [
  { key: "logistica", label: "LOGISTICA" },
  { key: "contabilidad", label: "CONTABILIDAD" },
  { key: "cambios_almacen", label: "CAMBIOS DE ALMACÉN" },
  { key: "historial", label: "HISTORIAL" },
  { key: "stock", label: "STOCK GENERAL" },
];

const LEYENDA_TIPO = [
  { key: "entrada", label: "Entrada" },
  { key: "salida", label: "Salida" },
  { key: "saldo", label: "Saldo inicial" },
];

export default function Movimientos() {
  const { rol } = usePermissions();
  const [tab, setTab] = useState(
    rol === "ADMIN_CONTABILIDAD" ? "contabilidad" : "logistica"
  );

  // Si el rol llega después del primer render, lo manda a CONTABILIDAD una sola vez
  useEffect(() => {
    if (rol === "ADMIN_CONTABILIDAD") setTab("contabilidad");
  }, [rol]);
  const [cargando, setCargando] = useState(false);

  return (
    <div className="mov-page">
      <LoadingOverlay
        show={cargando}
        title="Cargando movimientos"
        subtitle="Consultando el historial de operaciones..."
      />
      <header className="mov-header">
        <h1 className="mov-titulo">Movimientos</h1>
        <p className="mov-subtitulo">
          Gestiona las validaciones, cambios de almacén y el stock general.
        </p>
      </header>

      <div className="mov-tabs-wrap">
        <nav className="mov-tabs" role="tablist" aria-label="Secciones de movimientos">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`mov-tab ${tab === t.key ? "is-active" : ""}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </nav>


      </div>

      <main className="mov-content" key={tab}>
        {tab === "logistica" && <TablaLogistica onLoadingChange={setCargando} />}
        {tab === "contabilidad" && <TablaContabilidad onLoadingChange={setCargando} />}
        {tab === "cambios_almacen" && <TablaCambiosAlmacenPendientes onLoadingChange={setCargando} />}
        {tab === "historial" && <TablaHistorialCompleto onLoadingChange={setCargando} />}
        {tab === "stock" && <TablaStockCompleto onLoadingChange={setCargando} />}
      </main>
    </div>
  );
}