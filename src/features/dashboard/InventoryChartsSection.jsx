import { useEffect, useState, useMemo, useRef } from "react";
import api from "../../api/api";
import { Line, Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";

import "./InventoryChartsSection.css";
import useRealtime from "../../hooks/useRealtime";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
  ChartDataLabels
);

ChartJS.defaults.font.family = "Inter, sans-serif";
ChartJS.defaults.color = "#7a889c";

// degradado suave bajo la línea
const areaGradient = (rgb) => (context) => {
  const { chart } = context;
  const { ctx, chartArea } = chart;
  if (!chartArea) return `rgba(${rgb},0.12)`;
  const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
  g.addColorStop(0, `rgba(${rgb},0.28)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  return g;
};

// lee data-theme y se actualiza solo al pulsar el botón del sidebar
const useTemaOscuro = () => {
  const leer = () =>
    document.documentElement.getAttribute("data-theme") === "dark";
  const [oscuro, setOscuro] = useState(leer);

  useEffect(() => {
    const obs = new MutationObserver(() => setOscuro(leer()));
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => obs.disconnect();
  }, []);

  return oscuro;
};

export default function InventoryChartsSection({
  categoria = "",
  mes = "",
  graficoActivo = null,
  onSelect,
  onClear
}) {

  const chartValorRef = useRef(null);
  const chartStockRef = useRef(null);

  /* ================= STATE ================= */
  const [resumenAnual, setResumenAnual] = useState([]);
  const [loading, setLoading] = useState(true);

  const [topValor, setTopValor] = useState([]);
  const [stockProductos, setStockProductos] = useState([]);
  const [rotacion, setRotacion] = useState([]);
  const [empresasValor, setEmpresasValor] = useState([]);

  const [hasMoreValor, setHasMoreValor] = useState(true);
  const [hasMoreStock, setHasMoreStock] = useState(true);

  const [pageValor, setPageValor] = useState(0);
  const [sizeValor, setSizeValor] = useState(10);
  const [orderValor, setOrderValor] = useState("desc");

  const [pageStock, setPageStock] = useState(0);
  const [sizeStock, setSizeStock] = useState(10);
  const [orderStock, setOrderStock] = useState("desc");

  const [activeIndexValor, setActiveIndexValor] = useState(null);
  const [activeIndexStock, setActiveIndexStock] = useState(null);

  const currentMonthIndex = new Date().getMonth();
    // contador que fuerza la recarga cuando el servidor avisa de un cambio
  const [refresco, setRefresco] = useState(0);
  useRealtime(
    ["stock:cambio", "movimientos:cambio", "productos:cambio"],
    () => setRefresco((n) => n + 1),
    1000
  );

    const oscuro = useTemaOscuro();
  const T = {
    texto: oscuro ? "#f1f6fd" : "#111827",     // números sobre barras y líneas
    eje: oscuro ? "#b6c2d6" : "#6b7280",       // etiquetas del eje X
    ejeY: oscuro ? "#b6c2d6" : "#7a889c",      // etiquetas del eje Y
    grid: oscuro ? "#27344d" : "#eef2f8",      // cuadrícula
    leyenda: oscuro ? "#e5edf8" : "#4a5c75",   // leyenda del pie
    tooltip: oscuro ? "#243658" : "#11376b",   // fondo del tooltip
    pieBorde: oscuro ? "#111c33" : "#fff",     // borde entre porciones
  };

  /* ================= UTILS ================= */
  const formatK = (value) => {
    if (value >= 1000) {
      return (value / 1000).toFixed(1).replace(".0", "") + "K";
    }
    return value;
  };

  const buildQuery = () => {
    const params = new URLSearchParams();
    if (categoria) params.append("categoria", categoria);
    params.append("mes", mes);
    return params.toString();
  };

  /* ================= LOAD ================= */

  // Resumen anual (3 gráficos de línea)
  useEffect(() => {
    const load = async () => {
      try {
        const year = new Date().getFullYear();
        const res = await api.get(`/api/dashboard/resumen-anual?anio=${year}`);
        setResumenAnual(res.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [refresco]);

  // Rotación + valor por empresa
  useEffect(() => {
    const load = async () => {
      try {
        const query = buildQuery();
        const [rotRes, empRes] = await Promise.all([
          api.get(`/api/dashboard/rotacion?${query}`),
          api.get(`/api/dashboard/valor-por-empresa?${query}`)
        ]);
        setRotacion(Array.isArray(rotRes.data) ? rotRes.data : []);
        setEmpresasValor(Array.isArray(empRes.data) ? empRes.data : []);
      } catch (e) {
        console.error(e);
      }
    };
    load();
  }, [categoria, mes, refresco]);

  // Top por valor
  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(
          `/api/dashboard/top-productos-valor?page=${pageValor}&size=${sizeValor}&order=${orderValor}&${buildQuery()}`
        );
        setTopValor(Array.isArray(res.data?.data) ? res.data.data : []);
        setHasMoreValor(!!res.data?.hasMore);
      } catch (e) {
        console.error(e);
      }
    };
    load();
  }, [pageValor, sizeValor, orderValor, categoria, mes, refresco]);

  // Top por stock
  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(
          `/api/dashboard/productos-stock?page=${pageStock}&size=${sizeStock}&order=${orderStock}&${buildQuery()}`
        );
        setStockProductos(Array.isArray(res.data?.data) ? res.data.data : []);
        setHasMoreStock(!!res.data?.hasMore);
      } catch (e) {
        console.error(e);
      }
    };
    load();
 }, [pageStock, sizeStock, orderStock, categoria, mes, refresco]);

  /* ================= RESETS ================= */

  // cambia categoría o mes: volver a la página 1 y quitar resaltado
  useEffect(() => {
    setPageValor(0);
    setPageStock(0);
    setActiveIndexValor(null);
    setActiveIndexStock(null);
  }, [categoria, mes]);

  // cambia el orden: página 1, quitar resaltado y limpiar selección del dashboard
  useEffect(() => {
    setPageValor(0);
    setActiveIndexValor(null);
    onClear?.();
  }, [orderValor]);

  useEffect(() => {
    setPageStock(0);
    setActiveIndexStock(null);
    onClear?.();
  }, [orderStock]);

  useEffect(() => { setActiveIndexValor(null); }, [sizeValor]);
  useEffect(() => { setActiveIndexStock(null); }, [sizeStock]);

  // el dashboard limpió la selección (botón Limpiar, cambio de mes, etc.)
  useEffect(() => {
    if (!graficoActivo) {
      setActiveIndexValor(null);
      setActiveIndexStock(null);
    }
  }, [graficoActivo]);

  /* ================= CLICK / HOVER ================= */
  const handleBarClick = (event, elements) => {
    if (!elements.length) return;
    const index = elements[0].index;
    setActiveIndexValor(index);
    const item = topValor[index];
    if (!item) return;
    onSelect?.(item.codigo_producto, "valor");
  };

  const handleStockBarClick = (event, elements) => {
    if (!elements.length) return;
    const index = elements[0].index;
    setActiveIndexStock(index);
    const item = stockProductos[index];
    if (!item) return;
    onSelect?.(item.codigo_producto, "stock");
  };

  const leaveChart = (ref, setActive) => {
    setActive(null);
    const chart = ref.current;
    if (chart) {
      chart.setActiveElements([]);
      chart.tooltip?.setActiveElements([], { x: 0, y: 0 });
      chart.update();
    }
  };

  /* ================= DATA: LÍNEAS ================= */
  const { labels, valores, entradas, salidas } = useMemo(() => {
    const ordenado = [...resumenAnual].sort((a, b) =>
      a.mes.localeCompare(b.mes)
    );
    const meses = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

    return {
      labels: ordenado.map(r => meses[Number(r.mes.split("-")[1]) - 1]),
      valores: ordenado.map(r => Number(r.valor)),
      entradas: ordenado.map(r => Number(r.entradas)),
      salidas: ordenado.map(r => Number(r.salidas))
    };
  }, [resumenAnual]);

  /* ================= DATA: BARRAS Y PIE ================= */
  const dataValor = useMemo(() => ({
    labels: topValor.map(p => String(p?.codigo_producto ?? "SIN CODIGO")),
    datasets: [{
      data: topValor.map(p => Number(p.valor_total_producto ?? 0)),
      backgroundColor: topValor.map((_, i) =>
        i === activeIndexValor ? "#0f5fb8" : "#b9d1ee"
      ),
      borderRadius: 8, maxBarThickness: 38,
    }]
  }), [topValor, activeIndexValor]);

  const dataStock = useMemo(() => ({
    labels: stockProductos.map(p => String(p?.codigo_producto ?? "SIN CODIGO")),
    datasets: [{
      data: stockProductos.map(p => Number(p.stock_total_producto || 0)),
      backgroundColor: stockProductos.map((_, i) =>
        i === activeIndexStock ? "#15803d" : "#a9dcbd"
      ),
      borderRadius: 8, maxBarThickness: 38,
    }]
  }), [stockProductos, activeIndexStock]);

  const getColorRotacion = (estado) => {
    if (!estado) return "#7a889c";
    const e = String(estado).toLowerCase();
    if (e.includes("inmovilizado")) return "#e25b5b";
    if (e.includes("lenta")) return "#f2b81f";
    if (e.includes("normal")) return "#22a35a";
    return "#7a889c";
  };

  const rotacionAgrupada = useMemo(() => {
    const map = new Map();
    rotacion.forEach((r) => {
      const label =
        String(r?.estado ?? "SIN ESTADO")
          .replace(/^[^\p{L}\p{N}]+/u, "")
          .trim() || "SIN ESTADO";
      const key = label.toLowerCase();
      const prev = map.get(key);
      map.set(key, {
        estado: prev ? prev.estado : label,
        total: (prev ? prev.total : 0) + Number(r.total || 0)
      });
    });
    return [...map.values()];
  }, [rotacion]);

  const dataRotacion = useMemo(() => ({
    labels: rotacionAgrupada.map(r => r.estado),
    datasets: [{
      data: rotacionAgrupada.map(r => r.total),
      backgroundColor: rotacionAgrupada.map(r => getColorRotacion(r.estado)),
            borderColor: T.pieBorde,
      borderWidth: 3,
      hoverOffset: 6
    }]
  }), [rotacionAgrupada, oscuro]);

  const dataEmpresas = useMemo(() => ({
    labels: empresasValor.map(e => String(e?.empresa ?? "SIN EMPRESA")),
    datasets: [{
      data: empresasValor.map(e => Number(e.valor_inventario)),
      backgroundColor: "#0f5fb8",
      borderRadius: 8, maxBarThickness: 38,
    }]
  }), [empresasValor]);

  /* ================= OPTIONS: LÍNEAS ================= */
  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 30 } },
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
          backgroundColor: T.tooltip,
        padding: 10,
        cornerRadius: 10,
        displayColors: false,

        callbacks: {
          title: (items) => labels[items[0].dataIndex],
          label: (ctx) => {
            const isCurrent = ctx.dataIndex === currentMonthIndex;
            return `S/ ${
              isCurrent
                ? new Intl.NumberFormat("es-PE").format(ctx.raw)
                : formatK(ctx.raw)
            }`;
          }
        }
      },
      datalabels: {
        display: (ctx) => ctx.dataIndex === currentMonthIndex || ctx.dataIndex % 2 === 0,
        anchor: "end",
        align: "top",
        clamp: true,
        clip: false,
        offset: (ctx) => (ctx.dataIndex === currentMonthIndex ? 12 : 6),
        color: T.texto,
        font: (ctx) => ({
          weight: "bold",
          size: ctx.dataIndex === currentMonthIndex ? 16 : 10
        }),
        formatter: (value, ctx) =>
          ctx.dataIndex === currentMonthIndex
            ? new Intl.NumberFormat("es-PE").format(value)
            : formatK(value)
      }
    },
scales: {
  x: { grid: { display: false }, border: { display: false }, ticks: { color: T.eje, autoSkip: true, maxTicksLimit: 6 } },
  y: { grid: { color: T.grid }, border: { display: false }, ticks: { color: T.ejeY, callback: (value) => formatK(value) } }
}
  };

  /* ================= OPTIONS: BARRAS Y PIE ================= */
  const barBaseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "nearest", intersect: true },
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: T.tooltip, titleColor: "#fff", bodyColor: "#fff", padding: 10, cornerRadius: 10 }
    },
    scales: {
      x: {
        ticks: {
          color: "#6b7280",
          autoSkip: false,
          maxRotation: 45,
          minRotation: 45,
          callback: function (value) {
            const label = this.getLabelForValue(value);
            if (!label) return "";
            const str = String(label);
            const chunkSize = 15;
            const result = [];
            for (let i = 0; i < str.length; i += chunkSize) {
              result.push(str.substring(i, i + chunkSize));
            }
            return result;
          }
        }
      },
    y: {
      ticks: { color: T.ejeY },
      grid: { color: T.grid },
      border: { display: false }
    }
    }
  };

  const valorBarOptions = {
    ...barBaseOptions,
    layout: { padding: { top: 20 } },
    scales: {
      ...barBaseOptions.scales,
      y: { ...barBaseOptions.scales.y, grace: "10%" }
    },
    plugins: {
      ...barBaseOptions.plugins,
      datalabels: {
        anchor: "end",
        align: "top",
        offset: 4,
        clamp: true,
        clip: false,
        color: T.texto,
        font: { weight: "bold", size: 10 },
        display: (context) => {
          const total = context.dataset.data.length;
          if (total > 10) return context.dataIndex % 2 === 0;
          return true;
        },
        formatter: (value) =>
          value >= 1000 ? `S/ ${(value / 1000).toFixed(1)}K` : `S/ ${value}`
      }
    },
    onClick: handleBarClick
  };

  const stockBarOptions = {
    ...barBaseOptions,
    layout: { padding: { top: 20 } },
    scales: {
      ...barBaseOptions.scales,
      y: { ...barBaseOptions.scales.y, grace: "10%" }
    },
    plugins: {
      ...barBaseOptions.plugins,
      datalabels: {
        display: true,
        anchor: "end",
        align: "top",
        offset: 4,
        clamp: true,
        clip: false,
        color: T.texto,
        font: { weight: "bold", size: 10 },
        formatter: (value) => new Intl.NumberFormat("es-PE").format(value)
      }
    },
    onClick: handleStockBarClick
  };

  const rotacionOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: 10 },
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: T.leyenda, font: { size: 12, weight: "600" }, padding: 15, usePointStyle: true, boxWidth: 8 }
      },
      tooltip: { backgroundColor: T.tooltip, titleColor: "#fff", bodyColor: "#fff", padding: 10, cornerRadius: 10 },
      datalabels: {
        color: "#fff",
        font: { weight: "bold", size: 12 },
        anchor: "center",
        align: "center",
        offset: 0,
        clamp: true,
        clip: false,
        display: (context) => {
          const value = context.dataset.data[context.dataIndex];
          const total = context.dataset.data.reduce((a, b) => a + b, 0);
          return (value / total) * 100 > 4;
        },
        formatter: (value, context) => {
          const total = context.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
          return `${((value / total) * 100).toFixed(1)}%`;
        },
        textStrokeColor: "rgba(17,55,107,0.55)",
        textStrokeWidth: 2
      }
    }
  };

  const empresaOptions = {
    ...barBaseOptions,
    indexAxis: "y",
    layout: { padding: { right: 30, left: 10 } },
    scales: {
      ...barBaseOptions.scales,
      x: { ...barBaseOptions.scales.x, grace: "10%" }
    },
    plugins: {
      ...barBaseOptions.plugins,
      datalabels: {
        display: true,
        anchor: "end",
        align: "right",
        offset: 6,
        clamp: false,
        clip: false,
        color: T.texto,
        font: { weight: "bold", size: 10 },
        formatter: (value) => `S/ ${new Intl.NumberFormat("es-PE").format(value)}`
      }
    }
  };

  /* ================= UI ================= */
  return (
    <>
      {/* ============ LÍNEAS: valor, entradas, salidas ============ */}
      {loading ? (
        <div className="charts-loading">Cargando gráficos...</div>
      ) : (
        <div className="charts-layout">

          <div className="chart-card big">
            <h3>Valor inventario</h3>
            <div className="chart-body big-chart">
              <Line
                data={{
                  labels,
                  datasets: [{
                    label: "Valor (S/)",
                    data: valores,
                    borderColor: "#0f5fb8",
                    backgroundColor: areaGradient("15,95,184"),
                    borderWidth: 2.5,
                    pointBackgroundColor: "#fff",
                    pointBorderColor: "#0f5fb8",
                    pointBorderWidth: 2,
                    pointHoverRadius: 7,
                    tension: 0.4,
                    fill: true,
                    pointRadius: (ctx) =>
                      ctx.dataIndex === currentMonthIndex ? 7 : 4
                  }]
                }}
                options={lineOptions}
              />
            </div>
          </div>

          <div className="charts-right">

            <div className="chart-card small">
              <h3>Entradas</h3>
              <div className="chart-body small-chart">
                <Line
                  data={{
                    labels,
                    datasets: [{
                      label: "Entradas",
                      data: entradas,
                      borderColor: "#22a35a",
                      backgroundColor: areaGradient("34,163,90"),
                      borderWidth: 2.5,
                      pointRadius: 3,
                      pointHoverRadius: 6,
                      pointBackgroundColor: "#fff",
                      pointBorderColor: "#22a35a",
                      pointBorderWidth: 2,
                      tension: 0.4,
                      fill: true
                    }]
                  }}
                  options={lineOptions}
                />
              </div>
            </div>

            <div className="chart-card small">
              <h3>Salidas</h3>
              <div className="chart-body small-chart">
                <Line
                  data={{
                    labels,
                    datasets: [{
                      label: "Salidas",
                      data: salidas,
                      borderColor: "#e25b5b",
                      backgroundColor: areaGradient("226,91,91"),
                      borderWidth: 2.5,
                      pointRadius: 3,
                      pointHoverRadius: 6,
                      pointBackgroundColor: "#fff",
                      pointBorderColor: "#e25b5b",
                      pointBorderWidth: 2,
                      tension: 0.4,
                      fill: true
                    }]
                  }}
                  options={lineOptions}
                />
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ============ BARRAS Y PIE ============ */}
      <div className="charts-grid">

        {/* ---- Inventario por valor ---- */}
        <div className={`chart-card ${graficoActivo === "valor" ? "chart-active" : ""}`}>
          <div className="chart-header">
            <h3>Inventario por valor</h3>
            <div className="chart-buttons">
              <button
                className={orderValor === "desc" ? "btn-active" : "btn"}
                onClick={() => setOrderValor("desc")}
              >
                Mayor
              </button>
              <button
                className={orderValor === "asc" ? "btn-active" : "btn"}
                onClick={() => setOrderValor("asc")}
              >
                Menor
              </button>
              <select
                value={sizeValor}
                onChange={(e) => setSizeValor(Number(e.target.value))}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>
          </div>

          <div
            className="chart-body"
            onMouseLeave={() => leaveChart(chartValorRef, setActiveIndexValor)}
          >
            <Bar
              key={`valor-${pageValor}-${sizeValor}-${orderValor}-${mes}-${categoria}`}
              ref={chartValorRef}
              data={dataValor}
              options={valorBarOptions}
            />
          </div>

          <div className="pagination-controls">
            <button
              onClick={() => setPageValor(p => Math.max(p - 1, 0))}
              disabled={pageValor === 0}
            >
              ◀ Anterior
            </button>
            <span>Página {pageValor + 1}</span>
            <button
              onClick={() => setPageValor(p => p + 1)}
              disabled={!hasMoreValor}
            >
              Siguiente ▶
            </button>
          </div>
        </div>

        {/* ---- Inventario por stock ---- */}
        <div className={`chart-card ${graficoActivo === "stock" ? "chart-active" : ""}`}>
          <div className="chart-header">
            <h3>Inventario por stock</h3>
            <div className="chart-buttons">
              <button
                className={orderStock === "desc" ? "btn-active" : "btn"}
                onClick={() => setOrderStock("desc")}
              >
                Mayor
              </button>
              <button
                className={orderStock === "asc" ? "btn-active" : "btn"}
                onClick={() => setOrderStock("asc")}
              >
                Menor
              </button>
              <select
                value={sizeStock}
                onChange={(e) => setSizeStock(Number(e.target.value))}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>
          </div>

          <div
            className="chart-body"
            onMouseLeave={() => leaveChart(chartStockRef, setActiveIndexStock)}
          >
            <Bar ref={chartStockRef} data={dataStock} options={stockBarOptions} />
          </div>

          <div className="pagination-controls">
            <button
              onClick={() => setPageStock(p => Math.max(p - 1, 0))}
              disabled={pageStock === 0}
            >
              ◀ Anterior
            </button>
            <span>Página {pageStock + 1}</span>
            <button
              onClick={() => setPageStock(p => p + 1)}
              disabled={!hasMoreStock}
            >
              Siguiente ▶
            </button>
          </div>
        </div>

        {/* ---- Rotación ---- */}
        <div className="chart-card">
          <h3>Rotación inventario</h3>
          <div className="chart-body">
            <Pie data={dataRotacion} options={rotacionOptions} />
          </div>
        </div>

        {/* ---- Valor por empresa ---- */}
        <div className="chart-card">
          <h3>Valor por empresa</h3>
          <div className="chart-body">
            <Bar data={dataEmpresas} options={empresaOptions} />
          </div>
        </div>

      </div>
    </>
  );
}