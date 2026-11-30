import React, { useEffect, useState } from "react";
import "./TablaMovimientos.css";

const POR_PAGINA = 20;

/* ---------- Piezas reutilizables ---------- */

export function FechaDoble({ fecha }) {
  const d = fecha ? new Date(fecha) : null;
  if (!d || isNaN(d)) return "-";

  return (
    <div className="tm-fecha">
      <span>
        {d.toLocaleDateString("es-PE", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).replace(".", "")}
      </span>

      <span>
        {d.toLocaleTimeString("es-PE", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }).toLowerCase()}
      </span>
    </div>
  );
}

export function BadgeEstado({ estado }) {
  if (!estado) return "-";
  return (
    <span className="tm-badge" data-estado={estado}>
      {estado.replaceAll("_", " ")}
    </span>
  );
}

const FilaEstado = ({ cols, texto }) => (
  <tr className="tm-estado-fila">
    <td colSpan={cols}>{texto}</td>
  </tr>
);

const claseCelda = (c) =>
  [c.num && "num", c.nowrap && "nowrap", c.full && "tm-full"]
    .filter(Boolean)
    .join(" ") || undefined;

/**
 * Props:
 *  titulo, columnas [{label, render, num?, nowrap?, full?}], rows
 *  chips [{key,label,tono,count?}], chipActivo, onChip
 *  busqueda, onBusqueda   (si no pasas onBusqueda, no se dibuja el buscador)
 *  acciones               (nodo extra en la barra superior)
 *  rowKey(r), rowTono(r)  ("entrada" | "salida" | "ajuste" | "")
 *  loading, mostrarCargando (texto "Cargando..." dentro de la tabla)
 *  vacio, children        (modales: van FUERA de la sección)
 */
export default function TablaBase({
  titulo,
  columnas,
  rows,
  chips = [],
  chipActivo,
  onChip,
  busqueda = "",
  onBusqueda,
  acciones,
  rowKey = (r) => r.id,
  rowTono,
  rowStyle,
  loading = false,
  mostrarCargando = false,
  vacio = "No hay datos",
  children,
}) {

    const [pagina, setPagina] = useState(1);

  // al cambiar de chip o buscar, vuelve a la página 1
  useEffect(() => {
    setPagina(1);
  }, [chipActivo, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(rows.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * POR_PAGINA;
  const filasPagina = rows.slice(inicio, inicio + POR_PAGINA);

  return (
    <>
      <section className="tm">
        <header className="tm-toolbar">
          {titulo && <h2 className="tm-titulo">{titulo}</h2>}

          {chips.length > 0 && (
            <div className="tm-filtros" role="tablist">
              {chips.map((ch) => (
                <button
                  key={ch.key}
                  type="button"
                  role="tab"
                  aria-selected={chipActivo === ch.key}
                  data-tono={ch.tono}
                  className={`tm-chip ${chipActivo === ch.key ? "is-active" : ""}`}
                  onClick={() => onChip(ch.key)}
                >
                  {ch.label}
                  {ch.count !== undefined && <span className="tm-count">{ch.count}</span>}
                </button>
              ))}
            </div>
          )}

          {acciones}

          {onBusqueda && (
            <input
              type="search"
              className="tm-buscar"
              placeholder="Buscar..."
              value={busqueda}
              onChange={(e) => onBusqueda(e.target.value)}
            />
          )}
        </header>

        <div className="tm-scroll">
          <table className="tm-tabla">
            <thead>
              <tr>
                {columnas.map((c, i) => (
                  <th
                    key={c.label}
                    className={[
                      c.num && "num",
                      i === columnas.length - 1 && "tm-columna-fija",
                    ].filter(Boolean).join(" ")}
                  >
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                mostrarCargando && <FilaEstado cols={columnas.length} texto="Cargando..." />
              ) : rows.length === 0 ? (
                <FilaEstado cols={columnas.length} texto={vacio} />
              ) : (
                filasPagina.map((r) => (
                  <tr key={rowKey(r)} data-tono={rowTono?.(r) || undefined} style={rowStyle?.(r)}>
                  {columnas.map((c, i) => (
                    <td
                      key={c.label}
                      data-label={c.label}
                      className={[
                        claseCelda(c),
                        i === columnas.length - 1 && "tm-columna-fija",
                      ].filter(Boolean).join(" ")}
                    >
                      {c.render(r)}
                    </td>
                  ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && rows.length > POR_PAGINA && (
          <footer className="tm-pag">
            <span className="tm-pag-info">
              {inicio + 1}–{Math.min(inicio + POR_PAGINA, rows.length)} de {rows.length}
            </span>
            <div className="tm-pag-botones">
              <button
                type="button"
                onClick={() => setPagina(1)}
                disabled={paginaActual === 1}
                aria-label="Primera página"
              >
                «
              </button>
              <button
                type="button"
                onClick={() => setPagina(paginaActual - 1)}
                disabled={paginaActual === 1}
                aria-label="Página anterior"
              >
                ‹
              </button>
              <span className="tm-pag-actual">
                {paginaActual} / {totalPaginas}
              </span>
              <button
                type="button"
                onClick={() => setPagina(paginaActual + 1)}
                disabled={paginaActual === totalPaginas}
                aria-label="Página siguiente"
              >
                ›
              </button>
              <button
                type="button"
                onClick={() => setPagina(totalPaginas)}
                disabled={paginaActual === totalPaginas}
                aria-label="Última página"
              >
                »
              </button>
            </div>
          </footer>
        )}
      </section>

      {children}
    </>
  );
}