import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import api from "../../api/api";
import {
  Boxes,
  PackageCheck,
  Wallet,
  AlertTriangle,
  Tags,
  ChevronDown,
  Search,
  Check,
  X,
  Trash2,
  CalendarDays,
  Flag,
  ArrowDownToLine,
  ArrowUpFromLine,
  Repeat
} from "lucide-react";
import InventoryChartsSection from "./InventoryChartsSection";
import LoadingOverlay from "../../shared/loading/LoadingOverlay";

import { resolveImageUrl } from "../../utils/imageUrl";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,  
  LineElement,    
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

import "./InventoryDashboard.css";
import useRealtime from "../../hooks/useRealtime";

import ChartDataLabels from "chartjs-plugin-datalabels";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,  
  LineElement,   
  ArcElement,
  Tooltip,
  Legend,
  ChartDataLabels
);

function CategoriaSelect({ categorias, value, onChange, formatCurrency }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const selected = categorias.find(
    (c) => String(c.categoria_id) === String(value)
  );

  const maxStock = useMemo(
    () => Math.max(1, ...categorias.map((c) => Number(c.stock_total) || 0)),
    [categorias]
  );

  const filtradas = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return categorias;
    return categorias.filter((c) =>
      String(c.categoria || "").toLowerCase().includes(t)
    );
  }, [categorias, q]);

  const pick = (id) => {
    onChange(id);
    setOpen(false);
    setQ("");
  };

  return (
    <div className={`dk-select ${open ? "is-open" : ""}`} ref={wrapRef}>
      <button
        type="button"
        className="dk-select-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Tags size={18} className="dk-select-icon" />
        <span className={`dk-select-text ${selected ? "has-value" : ""}`}>
          {selected ? selected.categoria : "Todas las categorías"}
        </span>
        <ChevronDown size={18} className="dk-select-chevron" />
      </button>

      {open && (
        <div className="dk-select-panel" role="listbox">
          <div className="dk-select-search">
            <Search size={16} />
            <input
              autoFocus
              type="text"
              placeholder="Buscar categoría..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button type="button" onClick={() => setQ("")} aria-label="Borrar búsqueda">
                <X size={14} />
              </button>
            )}
          </div>

          <div className="dk-select-list">
            <button
              type="button"
              role="option"
              aria-selected={!value}
              className={`dk-option ${!value ? "is-selected" : ""}`}
              onClick={() => pick("")}
            >
              <span className="dk-option-main">
                <span className="dk-option-name">Todas las categorías</span>
                <span className="dk-option-meta">Sin filtro</span>
              </span>
              {!value && <Check size={16} />}
            </button>

            {filtradas.length === 0 && (
              <div className="dk-select-empty">Sin resultados</div>
            )}

            {filtradas.map((c) => {
              const active = String(c.categoria_id) === String(value);
              const pct = Math.round(((Number(c.stock_total) || 0) / maxStock) * 100);
              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  key={c.categoria_id}
                  className={`dk-option ${active ? "is-selected" : ""}`}
                  onClick={() => pick(String(c.categoria_id))}
                >
                  <span className="dk-option-main">
                    <span className="dk-option-name">{c.categoria}</span>
                    <span className="dk-option-meta">
                      Stock {Number(c.stock_total).toLocaleString("es-PE")} ·{" "}
                      {formatCurrency(c.valor_total)}
                    </span>
                    <span className="dk-option-bar">
                      <span style={{ width: `${pct}%` }} />
                    </span>
                  </span>
                  {active && <Check size={16} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function InventoryDashboard(){
 
/* ======================= STATE ======================= */

const [kpis,setKpis]=useState({});
const [inventario,setInventario]=useState([]);
const [categorias,setCategorias]=useState([]);
const [productoSeleccionado,setProductoSeleccionado]=useState(null);
const [abc,setABC]=useState([]);
const [heatmap,setHeatmap]=useState([]);
const [evolucionInventario, setEvolucionInventario] = useState([]);
const [valorMensual, setValorMensual] = useState([]);
const [resumenMensual, setResumenMensual] = useState([]);
const [imagenPreview, setImagenPreview] = useState(null);


const MESES = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
];

const dataValorMensual = useMemo(() => {
  return {
    labels: resumenMensual.map(r =>
      MESES[Number(r.mes.split("-")[1]) - 1]
    ),
    datasets: [
      {
        label: "Valor inventario",
        data: resumenMensual.map(r => Number(r.valor)),
        borderColor: "#16a34a",
        backgroundColor: "rgba(22,163,74,0.2)",
        tension: 0.3
      }
    ]
  };
}, [resumenMensual]);

const [entradasSalidas, setEntradasSalidas] = useState({});
const [sinMovimiento, setSinMovimiento] = useState([]);
const [rankingAntiguedad, setRankingAntiguedad] = useState([]);

const [movimientosProducto, setMovimientosProducto] = useState([]);
const totalEntradas = Number(entradasSalidas?.unidades_entrada ?? 0);
const totalSalidas = Number(entradasSalidas?.unidades_salida ?? 0);

const totalMovEntradas = entradasSalidas.movimientos_entrada || 0;
const totalMovSalidas = entradasSalidas.movimientos_salida || 0;

const [loading,setLoading]=useState(true);
const [comparacionMes, setComparacionMes] = useState({
  actual: {},
  anterior: {}
});

const [hasMoreTabla, setHasMoreTabla] = useState(true);
const [pageSize, setPageSize] = useState(10);
const [valorLimit, setValorLimit] = useState(100);
const [stockLimit, setStockLimit] = useState(100);
const [tablaLimit, setTablaLimit] = useState(10);

// ================= TABLA =================
const [pageTabla, setPageTabla] = useState(0);
const [sizeTabla, setSizeTabla] = useState(10);
const [busqueda, setBusqueda] = useState("");
const [busquedaDebounced, setBusquedaDebounced] = useState("");

useEffect(() => {
  const t = setTimeout(() => {
    setBusquedaDebounced(busqueda.trim());
    setPageTabla(0);
  }, 350);
  return () => clearTimeout(t);
}, [busqueda]);
const [stockInicial, setStockInicial] = useState(0);
const stockFinal = stockInicial + totalEntradas - totalSalidas;
const [graficoActivo, setGraficoActivo] = useState(null);
// valores: "valor" | "stock" | null

// ================= FILTRO GLOBAL (solo si quieres) =================
const [filters, setFilters] = useState({ categoria: "" });

const getCurrentMonth = () => {
  return new Date().toISOString().slice(0, 7);
};

const [mes, setMes] = useState(getCurrentMonth());
const tlGridRef = useRef(null);
const mesActualCentrado = useRef(false);

/* ======================= UTILS ======================= */

const formatCurrency=(value)=>
new Intl.NumberFormat("es-PE",{style:"currency",currency:"PEN"}).format(value||0);

/* ======================= QUERY ======================= */

const buildQuery = () => {
  const params = new URLSearchParams();

  if (filters.categoria) {
    params.append("categoria", filters.categoria);
  }

  params.append("mes", mes);

  return params.toString();
};
/* ======================= LOAD DATA ======================= */

const loadCategorias=async()=>{
  try{
    const res=await api.get("/api/dashboard/categorias-resumen");
    const ordenadas=(res.data||[]).sort((a,b)=>b.stock_total-a.stock_total);
    setCategorias(ordenadas);
  }catch(e){ console.error(e); }
};

const loadResumen = async () => {
  try {
    const query = buildQuery();

    const [kpisRes, abcRes, heatmapRes, evolucionRes] = await Promise.all([
      api.get(`/api/dashboard/kpis?${query}`),
      api.get(`/api/dashboard/abc-inventario?${query}`),
      api.get(`/api/dashboard/heatmap-almacenes?${query}`),
      api.get(`/api/dashboard/evolucion-inventario?${query}`)
    ]);

    setEvolucionInventario(evolucionRes.data || []);
    setKpis(kpisRes.data || {});
    setABC(abcRes.data || []);
    setHeatmap(heatmapRes.data || []);
  } catch (e) {
    console.error(e);
  }
};


  const loadValorMensual = async () => {
    try {
      const res = await api.get(
        `/api/dashboard/valor-inventario-mensual?${buildQuery()}`
      );

      setValorMensual(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

const loadExtras = async () => {
  try {
    const queryActual = buildQuery();

    let mesAnterior = "";

    if (mes) {
      const [y, m] = mes.split("-").map(Number);

      const date = new Date(y, m - 1);
      date.setMonth(date.getMonth() - 1);

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");

      mesAnterior = `${year}-${month}`;
    }

    const queryAnterior = new URLSearchParams({
      ...Object.fromEntries(new URLSearchParams(queryActual)),
      mes: mesAnterior
    }).toString();

    const [actual, anterior] = await Promise.all([
      api.get(`/api/dashboard/entradas-salidas?${queryActual}`),
      api.get(`/api/dashboard/entradas-salidas?${queryAnterior}`)
    ]);

    const [valorActual, valorAnterior] = await Promise.all([
      api.get(`/api/dashboard/valor-inventario?${queryActual}`),
      api.get(`/api/dashboard/valor-inventario?${queryAnterior}`)
    ]);

    setEntradasSalidas(actual.data || {});

    setComparacionMes({
      actual: {
        entradas: actual.data?.unidades_entrada || 0,
        salidas: actual.data?.unidades_salida || 0,
        valor: valorActual.data?.valor_final || 0
      },
      anterior: {
        entradas: anterior.data?.unidades_entrada || 0,
        salidas: anterior.data?.unidades_salida || 0,
        valor: valorAnterior.data?.valor_final || 0
      }
    });

  } catch (e) {
    console.error(e);
  }
};

const loadResumen12Meses = async () => {
  try {

    const year = new Date().getFullYear();

    // GENERAR ENERO → DICIEMBRE (FIJO)
    const meses = Array.from({ length: 12 }, (_, i) => {
      const month = String(i + 1).padStart(2, "0");
      return `${year}-${month}`;
    });

    const resultados = await Promise.all(
      meses.map(async (mesItem) => {

        // SOLO USA CATEGORÍA (NO ARRASTRES OTROS FILTROS)
        const params = new URLSearchParams();

        if (filters.categoria) {
          params.append("categoria", filters.categoria);
        }

        params.append("mes", mesItem);

        const query = params.toString();

        try {
          const [movRes, valorRes] = await Promise.all([
            api.get(`/api/dashboard/entradas-salidas?${query}`),
            api.get(`/api/dashboard/valor-inventario?${query}`)
          ]);

        return {
          mes: mesItem,

          inicial: Number(movRes.data?.unidades_inicial || 0),
          entradas: Number(movRes.data?.unidades_entrada || 0),
          salidas: Number(movRes.data?.unidades_salida || 0),

          monto_inicial: Number(movRes.data?.monto_inicial || 0),
          monto_entrada: Number(movRes.data?.monto_entrada || 0),
          monto_salida: Number(movRes.data?.monto_salida || 0),

          movimientos_inicial: Number(movRes.data?.movimientos_inicial || 0),
          movimientos_entrada: Number(movRes.data?.movimientos_entrada || 0),
          movimientos_salida: Number(movRes.data?.movimientos_salida || 0),

          valor: Number(valorRes.data?.valor_final || 0)
        };

        } catch (err) {
          console.error("Error en mes:", mesItem, err);

          // 🔥 fallback seguro
          return {
            mes: mesItem,
            entradas: 0,
            salidas: 0,
            valor: 0
          };
        }

      })
    );

    // ORDENAR POR MES (por si acaso)
    resultados.sort((a, b) => a.mes.localeCompare(b.mes));

    setResumenMensual(resultados);

  } catch (e) {
    console.error("ERROR GENERAL:", e);
  }
};

const loadTabla = async () => {
  try {
    const query = buildQuery();

    const res = await api.get(
      `/api/dashboard/inventario?page=${pageTabla}&size=${sizeTabla}&producto=${productoSeleccionado || ""}&tipo=${graficoActivo || ""}&buscar=${encodeURIComponent(busquedaDebounced)}&${query}`
    );

    setInventario(Array.isArray(res.data?.data) ? res.data.data : []);
    setHasMoreTabla(res.data.hasMore);
  } catch (e) {
    console.error(e);
  }
};

const loadResumenMensual = async () => {
  try {
    const year = new Date().getFullYear();

    const res = await api.get(
      `/api/dashboard/entradas-salidas-anual?anio=${year}`
    );

    setResumenMensual(res.data || []);

  } catch (e) {
    console.error(e);
  }
};

const loadMovimientosProducto = async (productoId) => {
  if (!productoId) return; // 🔥 evita undefined

  try {
    const res = await api.get(`/api/dashboard/movimientos-producto/${productoId}`);
    setMovimientosProducto(res.data || []);
  } catch (e) {
    console.error(e);
  }
};

// reset de la tabla cuando cambia categoría o mes
useEffect(() => {
  setPageTabla(0);
  setProductoSeleccionado(null);
  setGraficoActivo(null);
}, [filters.categoria, mes]);

useEffect(() => {
  loadCategorias();
}, []);

useEffect(() => {
  let cancelado = false;

  const cargarTodo = async () => {
    setLoading(true);

    // Espera a que TODAS terminen (aunque alguna falle)
    await Promise.allSettled([
      loadResumen(),
      loadResumen12Meses(),   // <- alimenta el "Resumen mensual"
      loadValorMensual(),
      loadExtras()
    ]);

    if (!cancelado) setLoading(false);
  };

  cargarTodo();

  // si cambia filtro/mes antes de terminar, ignora el resultado anterior
  return () => { cancelado = true; };
}, [filters, mes]);

useEffect(() => {
  loadTabla();
}, [pageTabla, sizeTabla, filters, productoSeleccionado, graficoActivo, mes, busquedaDebounced]);

// Recarga silenciosa (sin overlay) cuando algo cambia en el servidor
const recargarDashboard = () => {
  loadCategorias();
  loadResumen();
  loadResumen12Meses();
  loadValorMensual();
  loadExtras();
  loadTabla();
};

useRealtime(
  ["stock:cambio", "movimientos:cambio", "productos:cambio"],
  recargarDashboard,
  1000 // espera 1 s: el resumen mensual hace ~24 peticiones
);

useEffect(() => {
  return () => {
    ChartJS.getChart("canvas")?.destroy();
  };
}, []);

useEffect(() => {
  const handleKeyDown = (e) => {
    if (e.key === "Escape") setImagenPreview(null);
  };
  window.addEventListener("keydown", handleKeyDown);
  return () => window.removeEventListener("keydown", handleKeyDown);
}, []);

// Centrar el mes actual en el resumen mensual (solo la primera vez que carga)
useEffect(() => {
  if (mesActualCentrado.current) return;

  const grid = tlGridRef.current;
  if (!grid || resumenMensual.length === 0) return;

  const card = grid.querySelector(".tl-card.is-current");
  if (!card) return;

  const gridRect = grid.getBoundingClientRect();
  const cardRect = card.getBoundingClientRect();

  const left =
    grid.scrollLeft +
    (cardRect.left - gridRect.left) -
    (grid.clientWidth - cardRect.width) / 2;

  grid.scrollTo({ left: Math.max(0, left), behavior: "instant" });
  mesActualCentrado.current = true;
}, [resumenMensual]);

/* ===== selección que llega desde los gráficos ===== */
const handleSelectGrafico = (codigo, tipo) => {
  setProductoSeleccionado(codigo);
  setGraficoActivo(tipo);
  setPageTabla(0);
  setSizeTabla(10);

  if (tipo === "valor") {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  }
};

const handleClearGrafico = () => {
  setProductoSeleccionado(null);
  setGraficoActivo(null);
};

/* ======================= FILTER TABLE ======================= */
const inventarioFiltrado = useMemo(() => {
  let data = inventario;

  if (filters.categoria) {
    data = data.filter(i =>
      String(i.categoria_id) === String(filters.categoria)
    );
  }

  return data;
}, [inventario, filters]);

useEffect(() => {
  setProductoSeleccionado(null);
  setGraficoActivo(null); // 🔥 NUEVO
}, [filters.categoria]);
/* ======================= DATASETS ======================= */

const ROTACION = {
  "INVENTARIO INMOVILIZADO": { tono: "rojo", label: "Inmovilizado" },
  "ROTACION LENTA": { tono: "naranja", label: "Lenta" },
  "ROTACION NORMAL": { tono: "verde", label: "Normal" },
};

const getRotacion = (estado) =>
  ROTACION[estado] || { tono: "gris", label: estado || "—" };

const getRowColor = (() => {
  let lastCode = null;
  let toggle = false;

  return (codigo) => {
    if (codigo !== lastCode) {
      lastCode = codigo;
      toggle = !toggle;
    }

    return toggle ? "row-blue" : "row-white";
  };
})();

const limpiarSeleccion = () => {
  setBusqueda("");
  setProductoSeleccionado(null);
  setGraficoActivo(null);
  setPageTabla(0);
  setSizeTabla(10);
};
/* ======================= UI ======================= */

const getCategoriaNombre = (id) => {
  const cat = categorias.find(
    c => String(c.categoria_id) === String(id)
  );
  return cat ? cat.categoria : "";
};

return(

<>
<LoadingOverlay
  show={loading}
  title="Cargando dashboard"
  subtitle="Procesando inventario y métricas..."
/>

<div className="inventory-dashboard">

{/* ================= KPIs ================= */}
<section className="dk-section">

  <div className="dk-grid">

    <div className="dk-card dk-card--blue">
      <div className="dk-icon"><Boxes size={22} /></div>
      <div className="dk-info">
        <span className="dk-label">Productos</span>
        <span className="dk-value">
          {Number(kpis.productos ?? 0).toLocaleString("es-PE")}
        </span>
      </div>
    </div>

    <div className="dk-card dk-card--green">
      <div className="dk-icon"><PackageCheck size={22} /></div>
      <div className="dk-info">
        <span className="dk-label">Con stock</span>
        <span className="dk-value">
          {Number(kpis.productos_con_stock ?? 0).toLocaleString("es-PE")}
        </span>
      </div>
    </div>

    <div className="dk-card dk-card--teal">
      <div className="dk-icon"><Wallet size={22} /></div>
      <div className="dk-info">
        <span className="dk-label">Valor inventario</span>
        <span className="dk-value">{formatCurrency(kpis.valor)}</span>
      </div>
    </div>

    <div className="dk-card dk-card--warn">
      <div className="dk-icon"><AlertTriangle size={22} /></div>
      <div className="dk-info">
        <span className="dk-label">Inmovilizado</span>
        <span className="dk-value">
          {Number(kpis.inmovilizado ?? 0).toLocaleString("es-PE")}
        </span>
      </div>
    </div>

  </div>

  <div className="dk-filter">
    <div className="dk-filter-head">
      <span className="dk-filter-title">Filtro de categoría</span>
    </div>

    <div className="dk-filter-controls">
      <CategoriaSelect
        categorias={categorias}
        value={filters.categoria}
        onChange={(id) => setFilters({ ...filters, categoria: id })}
        formatCurrency={formatCurrency}
      />

      <button
        type="button"
        className="dk-clear"
        onClick={() => {
          setFilters({ ...filters, categoria: "" });
          limpiarSeleccion();
        }}
        title="Limpiar filtro"
      >
        <Trash2 size={16} />
        <span>Limpiar</span>
      </button>
    </div>

    {filters.categoria && (() => {
      const cat = categorias.find(
        (c) => String(c.categoria_id) === String(filters.categoria)
      );
      if (!cat) return null;
      return (
        <div className="dk-chips">
          <span className="dk-chip dk-chip--name">{cat.categoria}</span>
          <span className="dk-chip dk-chip--stock">
            Stock: {Number(cat.stock_total).toLocaleString("es-PE")}
          </span>
          <span className="dk-chip dk-chip--valor">
            Valor: {formatCurrency(cat.valor_total)}
          </span>
        </div>
      );
    })()}
  </div>

</section>

{/* ================= RESUMEN MENSUAL ================= */}
<section className="tl-section">

  <div className="tl-head">
    <div className="tl-head-title">
      <CalendarDays size={18} />
      <h3>Resumen mensual</h3>
    </div>

    <div className="tl-legend">
      <span className="tl-legend-item tl-ini"><Flag size={13} /> Saldo inicial</span>
      <span className="tl-legend-item tl-ent"><ArrowDownToLine size={13} /> Entradas</span>
      <span className="tl-legend-item tl-sal"><ArrowUpFromLine size={13} /> Salidas</span>
    </div>
  </div>

  <div className="tl-grid" ref={tlGridRef}>
    {resumenMensual.map((m, i) => {
      const mesActual = new Date().toISOString().slice(0, 7);
      const esMesActual = m.mes === mesActual;
      const esSeleccionado = m.mes === mes;
      const mesIndex = Number(m.mes.split("-")[1]) - 1;

      const inicial = Number(m.inicial) || 0;
      const entradas = Number(m.entradas) || 0;
      const salidas = Number(m.salidas) || 0;
      const movIni = Number(m.movimientos_inicial) || 0;
      const movEnt = Number(m.movimientos_entrada) || 0;
      const movSal = Number(m.movimientos_salida) || 0;

      const totalFlujo = entradas + salidas;
      const pctEnt = totalFlujo ? (entradas / totalFlujo) * 100 : 0;
      const pctSal = totalFlujo ? (salidas / totalFlujo) * 100 : 0;
      const neto = entradas - salidas;
      const sinActividad = movIni + movEnt + movSal === 0;

      return (
        <button
          type="button"
          key={m.mes || i}
          title="Ver este mes en el dashboard"
          onClick={() => setMes(m.mes)}
          className={`tl-card ${esMesActual ? "is-current" : ""} ${esSeleccionado ? "is-selected" : ""} ${sinActividad ? "is-empty" : ""}`}
        >
          <div className="tl-card-top">
            <span className="tl-month">{MESES[mesIndex]}</span>
            {esMesActual && <span className="tl-badge">Actual</span>}
            {esSeleccionado && !esMesActual && <span className="tl-badge tl-badge--sel">Viendo</span>}
          </div>

          <div className="tl-value-wrap">
            <span className="tl-value-label">Valor inventario</span>
            <span className="tl-value">{formatCurrency(m.valor)}</span>
          </div>

          {sinActividad ? (
            <div className="tl-none">Sin movimientos</div>
          ) : (
            <>
              <div className="tl-rows">
                {movIni > 0 && (
                  <div className="tl-row tl-ini">
                    <span className="tl-row-icon"><Flag size={14} /></span>
                    <span className="tl-row-qty">{inicial.toLocaleString("es-PE")}</span>
                    <span className="tl-row-amount">{formatCurrency(m.monto_inicial)}</span>
                  </div>
                )}

                <div className="tl-row tl-ent">
                  <span className="tl-row-icon"><ArrowDownToLine size={14} /></span>
                  <span className="tl-row-qty">{entradas.toLocaleString("es-PE")}</span>
                  <span className="tl-row-amount">{formatCurrency(m.monto_entrada)}</span>
                </div>

                <div className="tl-row tl-sal">
                  <span className="tl-row-icon"><ArrowUpFromLine size={14} /></span>
                  <span className="tl-row-qty">{salidas.toLocaleString("es-PE")}</span>
                  <span className="tl-row-amount">{formatCurrency(m.monto_salida)}</span>
                </div>
              </div>

              <div className="tl-bar" aria-hidden="true">
                <span className="tl-bar-ent" style={{ width: `${pctEnt}%` }} />
                <span className="tl-bar-sal" style={{ width: `${pctSal}%` }} />
              </div>

              <div className="tl-foot">
                <span className={`tl-net ${neto >= 0 ? "is-pos" : "is-neg"}`}>
                  Neto {neto >= 0 ? "+" : ""}{neto.toLocaleString("es-PE")}
                </span>
                <span className="tl-mov" title="Movimientos: inicial / entradas / salidas">
                  <Repeat size={12} /> {movIni}/{movEnt}/{movSal}
                </span>
              </div>
            </>
          )}
        </button>
      );
    })}
  </div>

</section>

{/* ================= GRÁFICOS ================= */}
<InventoryChartsSection
  categoria={filters.categoria}
  mes={mes}
  graficoActivo={graficoActivo}
  onSelect={handleSelectGrafico}
  onClear={handleClearGrafico}
/>

{/* ================= TABLA ================= */}
<div className="tabla-inventario">

<h3>
Detalle inventario
{productoSeleccionado && ` - Producto ${productoSeleccionado}`}
{graficoActivo && ` (Filtrado desde ${graficoActivo})`}
</h3>

<div className="ti-toolbar">
  <div className="ti-search">
    <Search size={16} />
    <input
      type="text"
      placeholder="Buscar por código..."
      value={busqueda}
      onChange={(e) => setBusqueda(e.target.value)}
    />
    {busqueda && (
      <button type="button" onClick={() => setBusqueda("")} aria-label="Borrar búsqueda">
        <X size={14} />
      </button>
    )}
  </div>

  <div className="pagination-controls">
    <button
      onClick={() => setPageTabla(p => Math.max(p - 1, 0))}
      disabled={pageTabla === 0}
    >
      ◀ Anterior
    </button>

    <span>Página {pageTabla + 1}</span>

    <button
      onClick={() => setPageTabla(p => p + 1)}
      disabled={!hasMoreTabla}
    >
      Siguiente ▶
    </button>
  </div>
</div>

<div className="historial-container">
<div className="tabla tabla-stock-dashboard">

<div className="fila header">
<div>Codigo</div>
<div>Producto</div>
<div>Empresa</div>
<div>Almacen</div>
<div>Fabricante</div>
<div className="num">Stock</div>
<div className="num">Precio</div>
<div className="num">Valor</div>
<div className="ctr">Dias</div>
<div className="ctr">Rotacion</div>
</div>

{inventarioFiltrado.length===0?(
<div className="empty">No hay datos</div>
):(
inventarioFiltrado.map((row,i)=>(

  <div
    key={i}
    className={`fila ${getRowColor(row.codigo_producto)}`}
  >

<div className="wrap" data-label="Código" title={row.codigo_producto}>{row.codigo_producto}</div>

<div
  className="celda-prod"
  title={row.producto}
  onClick={() => loadMovimientosProducto(row.producto_id)}
>
  <img
    src={resolveImageUrl({
      storage_provider: row.storage_provider,
      storage_key: row.storage_key
    })}
    alt="producto"
    onClick={(e) => {
      e.stopPropagation();
      setImagenPreview(
        resolveImageUrl({
          storage_provider: row.storage_provider,
          storage_key: row.storage_key
        })
      );
    }}
    onError={(e) => {
      e.target.src = "/no-image.png";
    }}
  />
  <span className="clamp2">{row.producto}</span>
</div>

<div className="wrap" data-label="Empresa" title={row.empresa}>{row.empresa}</div>
<div className="wrap" data-label="Almacén" title={row.almacen}>{row.almacen}</div>
<div className="wrap" data-label="Fabricante" title={row.fabricante}>{row.fabricante}</div>

<div className="num" data-label="Stock">{row.stock_lote}</div>
<div className="num" data-label="Precio">{formatCurrency(row.precio_promedio_lote)}</div>
<div className="num strong" data-label="Valor">{formatCurrency(row.valor_lote)}</div>

<div className="ctr" data-label="Días">{row.dias_sin_movimiento}</div>

<div className="ctr celda-rot" data-label="Rotación">
<span className={`estado estado--${getRotacion(row.estado_rotacion).tono}`}>
{getRotacion(row.estado_rotacion).label}
</span>
</div>

</div>
))
)}

</div>
</div>

{movimientosProducto.length > 0 && (
  <div className="movimientos-box">
    <h3>Movimientos del producto</h3>

    <div className="tabla">
      <div className="fila header">
        <div>Tipo</div>
        <div>Cantidad</div>
        <div>Precio</div>
        <div>Estado</div>
        <div>Fecha</div>
      </div>

      {movimientosProducto.map((m, i) => (
        <div key={i} className="fila">
          <div>{m.tipo_movimiento}</div>
          <div>{m.cantidad}</div>
          <div>{formatCurrency(m.precio)}</div>
          <div>{m.estado}</div>
          <div>{m.fecha}</div>
        </div>
      ))}
    </div>
  </div>
)}

</div>


{imagenPreview && (
  <div
    className="image-modal-overlay"
    onClick={() => setImagenPreview(null)}
  >
    <img
      src={imagenPreview}
      alt="preview"
      className="image-modal"
      onClick={(e) => e.stopPropagation()} // evita cerrar al hacer click en la imagen
    />
  </div>
)}

</div>
</>

);
}