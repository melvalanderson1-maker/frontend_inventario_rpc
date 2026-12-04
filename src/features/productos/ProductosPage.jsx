import React, { useEffect, useState, useRef, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../../api/axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { resolveImageUrl } from "../../utils/imageUrl";

import Can from "../../auth/Can";
import { usePermissions } from "../../auth/usePermissions";

import PaginationComponent from "../../shared/components/pagination/PaginationComponent";
import AccionesProducto from "./components/AccionesProducto";
import LoadingOverlay from "../../shared/loading/LoadingOverlay";
import CrearProducto from "./CrearProducto"; 

import {
  IconSearch,
  IconMic,
  IconDownload,
  IconPlus,
  IconBox,
  IconLayers,
  IconX,
  IconAlert,
  IconRefresh
} from "./components/Icons";

import "./productos.css";
import useRealtime from "../../hooks/useRealtime";

/* ------------------------------------------------------------
   Utilidades
   ------------------------------------------------------------ */

function hablar(texto) {
  if (!window.speechSynthesis) return;
  const msg = new SpeechSynthesisUtterance(texto);
  msg.lang = "es-PE";
  msg.rate = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(msg);
}

function exportarExcel(lista, nombre, categorias = []) {
  if (!lista.length) {
    alert("No hay productos para exportar");
    return;
  }

  const filas = lista.map((p) => ({
    ID: p.id,
    Código: p.codigo_modelo || p.codigo || "",
    Modelo: p.modelo || "",
    Marca: p.marca || "",
    Descripción: p.descripcion || "",
    Categoría:
      p.categoria_nombre ||
      categorias.find((c) => String(c.id) === String(p.categoria_id))?.nombre ||
      "",
    Stock: Number(p.stock_total ?? 0)
  }));

  const hoja = XLSX.utils.json_to_sheet(filas);
  hoja["!cols"] = [
    { wch: 8 }, { wch: 22 }, { wch: 18 }, { wch: 18 }, { wch: 50 }, { wch: 24 }, { wch: 10 }
  ];

  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, "Productos");

  const buffer = XLSX.write(libro, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });

  saveAs(blob, `${nombre}.xlsx`);
}

/* ------------------------------------------------------------
   Loader: tarjeta esqueleto
   ------------------------------------------------------------ */

function ProductoSkeleton() {
  return (
    <div className="pp-card pp-skeleton" aria-hidden="true">
      <div className="pp-sk pp-sk-img" />
      <div className="pp-card-body">
        <div className="pp-sk pp-sk-line" style={{ width: "55%" }} />
        <div className="pp-sk pp-sk-line" style={{ width: "40%" }} />
        <div className="pp-sk pp-sk-line" style={{ width: "90%" }} />
        <div className="pp-sk pp-sk-line" style={{ width: "75%" }} />
      </div>
      <div className="pp-card-foot">
        <div className="pp-sk pp-sk-pill" />
        <div className="pp-sk pp-sk-actions" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------
   Categoría con búsqueda por texto
   ------------------------------------------------------------ */

const normalizar = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function CategoriaCombo({ categorias, value, onChange }) {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState("");
  const [activo, setActivo] = useState(0);
  const raiz = useRef(null);

  const elegida = categorias.find((c) => String(c.id) === String(value));

  const filtradas = categorias.filter((c) =>
    normalizar(c.nombre).includes(normalizar(texto))
  );
  const opciones = texto.trim()
    ? filtradas
    : [{ id: "todas", nombre: "Todas las categorías" }, ...filtradas];

  useEffect(() => {
    const fuera = (e) => {
      if (raiz.current && !raiz.current.contains(e.target)) {
        setAbierto(false);
        setTexto("");
      }
    };
    document.addEventListener("mousedown", fuera);
    return () => document.removeEventListener("mousedown", fuera);
  }, []);

  const elegir = (op) => {
    onChange(String(op.id));
    setAbierto(false);
    setTexto("");
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAbierto(true);
      setActivo((i) => Math.min(i + 1, opciones.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActivo((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && abierto && opciones[activo]) {
      e.preventDefault();
      elegir(opciones[activo]);
    } else if (e.key === "Escape") {
      setAbierto(false);
      setTexto("");
    }
  };

  return (
    <div ref={raiz} className={`pp-combo ${abierto ? "abierto" : ""}`}>
      <div className="pp-combo-field">
        <input
          type="text"
          role="combobox"
          aria-expanded={abierto}
          aria-label="Categoría"
          placeholder="Todas las categorías"
          autoComplete="off"
          value={abierto ? texto : elegida ? elegida.nombre : ""}
          onFocus={() => {
            setAbierto(true);
            setTexto("");
            setActivo(0);
          }}
          onChange={(e) => {
            setTexto(e.target.value);
            setActivo(0);
            setAbierto(true);
          }}
          onKeyDown={onKeyDown}
        />
        <svg className="pp-combo-chevron" width="16" height="16" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" strokeWidth="2.4"
             strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>

      {abierto && (
        <ul className="pp-combo-list" role="listbox">
          {opciones.length === 0 ? (
            <li className="pp-combo-vacio">Sin coincidencias</li>
          ) : (
            opciones.map((op, i) => (
              <li
                key={op.id}
                role="option"
                aria-selected={String(op.id) === String(value)}
                className={`pp-combo-opt ${i === activo ? "activa" : ""} ${
                  String(op.id) === String(value) ? "elegida" : ""
                }`}
                onMouseEnter={() => setActivo(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  elegir(op);
                }}
              >
                {op.nombre}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
/* ------------------------------------------------------------
   Filtro desplegable (mismo estilo que Categoría)
   ------------------------------------------------------------ */

const OPCIONES_TIPO = [
  { value: "todos", label: "Todos los tipos" },
  { value: "simples", label: "Solo simples" },
  { value: "variantes", label: "Con variantes" }
];

const OPCIONES_STOCK = [
  { value: "todos", label: "Cualquier stock" },
  { value: "con", label: "Con stock" },
  { value: "sin", label: "Sin stock" }
];

function FiltroSelect({ opciones, value, onChange, label }) {
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(0);
  const raiz = useRef(null);

  const indiceElegido = Math.max(
    opciones.findIndex((o) => o.value === value),
    0
  );
  const elegida = opciones[indiceElegido];

  useEffect(() => {
    const fuera = (e) => {
      if (raiz.current && !raiz.current.contains(e.target)) setAbierto(false);
    };
    document.addEventListener("mousedown", fuera);
    return () => document.removeEventListener("mousedown", fuera);
  }, []);

  const abrir = () => {
    setActivo(indiceElegido);
    setAbierto(true);
  };

  const elegir = (op) => {
    onChange(op.value);
    setAbierto(false);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!abierto) abrir();
      else setActivo((i) => Math.min(i + 1, opciones.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!abierto) abrir();
      else setActivo((i) => Math.max(i - 1, 0));
    } else if ((e.key === "Enter" || e.key === " ") && abierto) {
      e.preventDefault();
      elegir(opciones[activo]);
    } else if (e.key === "Escape") {
      setAbierto(false);
    }
  };

  return (
    <div ref={raiz} className={`pp-combo ${abierto ? "abierto" : ""}`}>
      <button
        type="button"
        className="pp-combo-field pp-combo-btn"
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-label={label}
        onClick={() => (abierto ? setAbierto(false) : abrir())}
        onKeyDown={onKeyDown}
      >
        <span className="pp-combo-text">{elegida.label}</span>
        <svg className="pp-combo-chevron" width="16" height="16" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" strokeWidth="2.4"
             strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {abierto && (
        <ul className="pp-combo-list" role="listbox">
          {opciones.map((op, i) => (
            <li
              key={op.value}
              role="option"
              aria-selected={op.value === value}
              className={`pp-combo-opt ${i === activo ? "activa" : ""} ${
                op.value === value ? "elegida" : ""
              }`}
              onMouseEnter={() => setActivo(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                elegir(op);
              }}
            >
              {op.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
/* ------------------------------------------------------------
   Página
   ------------------------------------------------------------ */

export default function ProductosPage() {
  const { apiBase, can } = usePermissions();
  const puedeExportar = can("productos:exportar");
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [tipoProducto, setTipoProducto] = useState(searchParams.get("tipo") || "todos");
  const [stock, setStock] = useState(searchParams.get("stock") || "todos");
  const [categoria, setCategoria] = useState(searchParams.get("categoria") || "todas");

  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [exportando, setExportando] = useState(null); // "filtrados" | "todos" | null
  const [seleccionados, setSeleccionados] = useState({}); // { [id]: producto }
  const [rangoPaginas, setRangoPaginas] = useState("");
  const [marcandoPaginas, setMarcandoPaginas] = useState(false);
  const [escuchando, setEscuchando] = useState(false);
  const [mostrarCrear, setMostrarCrear] = useState(false);

  const [totalProductos, setTotalProductos] = useState(0);
  const [currentPage, setCurrentPage] = useState(
    parseInt(searchParams.get("page") || "1", 10)
  );
  const [itemsPerPage, setItemsPerPage] = useState(
    parseInt(searchParams.get("limit") || "20", 10)
  );
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [mensajeResultados, setMensajeResultados] = useState("");

  const peticionActual = useRef(0);
  const ultimoTotalHablado = useRef(null);

  const hayFiltros =
    search.trim() !== "" ||
    tipoProducto !== "todos" ||
    categoria !== "todas" ||
    stock !== "todos";

  /* ---------- Búsqueda por voz ---------- */
  function activarVoz() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Tu navegador no soporta búsqueda por voz");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "es-PE";
    recognition.interimResults = false;

    recognition.onstart = () => setEscuchando(true);
    recognition.onend = () => setEscuchando(false);
    recognition.onresult = (event) => setSearch(event.results[0][0].transcript);
    recognition.onerror = (e) => {
      setEscuchando(false);
      console.error("Error reconocimiento voz:", e);
    };

    recognition.start();
  }

  const limpiarFiltros = () => {
    setSearch("");
    setTipoProducto("todos");
    setCategoria("todas");
    setStock("todos");
  };

  /* ---------- Sincronizar filtros con la URL ---------- */
  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (tipoProducto !== "todos") params.tipo = tipoProducto;
    if (stock !== "todos") params.stock = stock;
    if (categoria !== "todas") params.categoria = categoria;
    if (itemsPerPage !== 20) params.limit = String(itemsPerPage);
    if (currentPage > 1) params.page = String(currentPage);
    setSearchParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, tipoProducto, stock, categoria, itemsPerPage, currentPage]);

  /* ---------- Categorías ---------- */
  useEffect(() => {
    if (!apiBase) return;
    api
      .get(`${apiBase}/categorias`)
      .then((res) => setCategorias(res.data.categorias || []))
      .catch(() => setCategorias([]));
  }, [apiBase]);

  /* ---------- Debounce de búsqueda (400 ms) ---------- */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  /* ---------- Cambiar filtro => página 1 ---------- */
  const filtrosPrevios = useRef(
    `${debouncedSearch}|${tipoProducto}|${categoria}|${stock}`
  );
  useEffect(() => {
    const actuales = `${debouncedSearch}|${tipoProducto}|${categoria}|${stock}`;
    if (filtrosPrevios.current === actuales) return; // no cambió nada: conserva la página
    filtrosPrevios.current = actuales;
    setCurrentPage(1);
  }, [debouncedSearch, tipoProducto, categoria, stock]);

  /* ---------- Carga de productos ---------- */
  const cargarProductos = useCallback((silencioso = false) => {
    const id = ++peticionActual.current;
    if (silencioso !== true) {
      setLoading(true);
      setError(false);
    }

    return api
      .get("/api/productos", {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          search: debouncedSearch.trim() || undefined,
          tipo: tipoProducto !== "todos" ? tipoProducto : undefined,
          categoria: categoria !== "todas" ? categoria : undefined,
          stock: stock !== "todos" ? stock : undefined
        }
      })
      .then((res) => {
        if (id !== peticionActual.current) return; // respuesta vieja
        setProductos(res.data.productos || []);
        setTotalProductos(res.data.paginacion?.total ?? 0);
      })
      .catch(() => {
        if (id !== peticionActual.current) return;
        if (silencioso === true) return; // si falla una recarga silenciosa, no borres lo que ya se ve
        setProductos([]);
        setError(true);
      })
      .finally(() => {
        if (id === peticionActual.current) setLoading(false);
      });
  }, [currentPage, itemsPerPage, debouncedSearch, tipoProducto, categoria, stock]);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

    /* ---------- Al volver del detalle: ubicar el producto ---------- */
  const yaUbicado = useRef(false);
  useEffect(() => {
    const from = searchParams.get("from");
    if (!from || loading || yaUbicado.current || productos.length === 0) return;
    const el = document.getElementById(`producto-${from}`);
    if (el) {
      yaUbicado.current = true;
      el.scrollIntoView({ block: "center" });
    }
  }, [productos, loading, searchParams]);

    useRealtime(
    ["productos:cambio", "stock:cambio"],
    () => cargarProductos(true)
  );

  const totalPages = Math.max(Math.ceil(totalProductos / itemsPerPage), 1);
  const paginaSegura = Math.min(currentPage, totalPages);

  /* ---------- Selección y exportación a Excel ---------- */
  const totalSeleccionados = Object.keys(seleccionados).length;

  const toggleSeleccion = (p) => {
    setSeleccionados((prev) => {
      const copia = { ...prev };
      if (copia[p.id]) delete copia[p.id];
      else copia[p.id] = p;
      return copia;
    });
  };

  const paginaMarcada =
    productos.length > 0 && productos.every((p) => seleccionados[p.id]);

  const togglePagina = () => {
    setSeleccionados((prev) => {
      const copia = { ...prev };
      if (paginaMarcada) productos.forEach((p) => delete copia[p.id]);
      else productos.forEach((p) => (copia[p.id] = p));
      return copia;
    });
  };

  const exportarDesdeServidor = async (modo) => {
    if (!puedeExportar) return;
    setExportando(modo);
    try {
      const params =
        modo === "filtrados"
          ? {
              search: debouncedSearch.trim() || undefined,
              tipo: tipoProducto !== "todos" ? tipoProducto : undefined,
              categoria: categoria !== "todas" ? categoria : undefined,
              stock: stock !== "todos" ? stock : undefined
            }
          : {};

      const res = await api.get("/api/productos/exportar", { params });
      exportarExcel(
        res.data.productos || [],
        modo === "filtrados" ? "productos_filtrados" : "productos_todos",
        categorias
      );
    } catch {
      alert("No se pudo exportar");
    } finally {
      setExportando(null);
    }
  };

  const exportarFiltrados = () => exportarDesdeServidor("filtrados");
  const exportarTodos = () => exportarDesdeServidor("todos");

  const exportarSeleccionados = () => {
    if (!puedeExportar) return;
    exportarExcel(Object.values(seleccionados), "productos_seleccionados", categorias);
  };


  const parsearPaginas = (texto, max) => {
    const set = new Set();
    texto.split(",").forEach((parte) => {
      const t = parte.trim();
      if (!t) return;

      const rango = t.match(/^(\d+)\s*-\s*(\d+)$/);
      if (rango) {
        let a = Number(rango[1]);
        let b = Number(rango[2]);
        if (a > b) [a, b] = [b, a];
        for (let i = a; i <= b; i++) if (i >= 1 && i <= max) set.add(i);
      } else if (/^\d+$/.test(t)) {
        const n = Number(t);
        if (n >= 1 && n <= max) set.add(n);
      }
    });
    return [...set].sort((a, b) => a - b);
  };

  const marcarPaginas = async () => {
    if (!puedeExportar) return;
    const paginas = parsearPaginas(rangoPaginas, totalPages);
    if (paginas.length === 0) {
      alert(`Escribe páginas válidas entre 1 y ${totalPages}. Ej: 1-3, 5`);
      return;
    }

    setMarcandoPaginas(true);
    try {
      const respuestas = await Promise.all(
        paginas.map((pg) =>
          api.get("/api/productos", {
            params: {
              page: pg,
              limit: itemsPerPage,
              search: debouncedSearch.trim() || undefined,
              tipo: tipoProducto !== "todos" ? tipoProducto : undefined,
              categoria: categoria !== "todas" ? categoria : undefined,
              stock: stock !== "todos" ? stock : undefined
            }
          })
        )
      );

      setSeleccionados((prev) => {
        const copia = { ...prev };
        respuestas.forEach((r) =>
          (r.data.productos || []).forEach((p) => (copia[p.id] = p))
        );
        return copia;
      });
      setRangoPaginas("");
    } catch {
      alert("No se pudieron marcar las páginas");
    } finally {
      setMarcandoPaginas(false);
    }
  };


  

  /* ---------- Mensaje hablado de resultados ---------- */
  useEffect(() => {
    if (!debouncedSearch.trim()) {
      setMensajeResultados("");
      ultimoTotalHablado.current = null;
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      return;
    }
    if (loading) return;
    if (ultimoTotalHablado.current === totalProductos) return;
    ultimoTotalHablado.current = totalProductos;

    const mensaje = `Se encontraron ${totalProductos} resultado${totalProductos !== 1 ? "s" : ""}`;
    setMensajeResultados(mensaje);
    hablar(mensaje);
  }, [totalProductos, debouncedSearch, loading]);

  /* ---------- Ruta al detalle (conserva filtros) ---------- */
  const rutaDetalle = (id) =>
    `../producto/${id}?${new URLSearchParams({
      search,
      tipo: tipoProducto,
      stock,
      categoria,
      page: String(currentPage),
      limit: String(itemsPerPage),
      from: String(id) // para resaltar/ubicar el producto al volver
    }).toString()}`;

  const primeraCarga = loading && productos.length === 0 && !error;

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div className="pp-page" aria-busy={loading}>
      <LoadingOverlay
        show={loading || exportando !== null || marcandoPaginas}
        title={
          exportando !== null
            ? "Exportando a Excel"
            : marcandoPaginas
            ? "Marcando páginas"
            : "Cargando productos"
        }
        subtitle={
          exportando !== null || marcandoPaginas
            ? "Esto puede tardar unos segundos..."
            : "Consultando el catálogo..."
        }
      />
      {/* Barra de progreso superior */}
      <div className={`pp-progress ${loading ? "activo" : ""}`} role="progressbar" aria-hidden={!loading} />

      {/* Encabezado */}
      <header className="pp-header">
        <div>
          <h2 className="pp-title">Productos</h2>
          <p className="pp-subtitle">
            {primeraCarga
              ? "Cargando catálogo…"
              : `${totalProductos} producto${totalProductos !== 1 ? "s" : ""} en total`}
          </p>
        </div>

        <div className="pp-header-actions">
          <Can permiso="productos:exportar">
            <div className="pp-export-group" role="group" aria-label="Exportar a Excel">
              <button
                type="button"
                className="pp-export-btn"
                onClick={exportarFiltrados}
                disabled={exportando !== null}
                title="Exporta todos los productos que coinciden con los filtros"
              >
                {exportando === "filtrados" ? <span className="pp-spinner" /> : <IconDownload size={16} />}
                <span>Filtrados</span>
              </button>

              <button
                type="button"
                className="pp-export-btn pp-export-sel"
                onClick={exportarSeleccionados}
                disabled={totalSeleccionados === 0}
                title="Exporta los productos marcados con la casilla"
              >
                <IconDownload size={16} />
                <span>Seleccionados</span>
                {totalSeleccionados > 0 && (
                  <span className="pp-export-count">{totalSeleccionados}</span>
                )}
              </button>

              <button
                type="button"
                className="pp-export-btn pp-export-all"
                onClick={exportarTodos}
                disabled={exportando !== null}
                title="Exporta todo el catálogo sin filtros"
              >
                {exportando === "todos" ? <span className="pp-spinner" /> : <IconDownload size={16} />}
                <span>Todo</span>
              </button>
            </div>
          </Can>

          <Can permiso="productos:crear">
            <button
              type="button"
              className="pp-btn pp-btn-primary"
              onClick={() => setMostrarCrear(true)}
            >
              <IconPlus />
              <span>Nuevo producto</span>
            </button>
          </Can>
        </div>
      </header>

      {/* Filtros */}
      <section className="pp-filtros" aria-label="Filtros de productos">
        <div className="pp-search">
          <IconSearch className="pp-search-icon" />
          <input
            type="search"
            placeholder="Buscar por texto o voz…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar productos"
          />
          {search && (
            <button
              type="button"
              className="pp-icon-btn"
              onClick={() => setSearch("")}
              title="Borrar búsqueda"
              aria-label="Borrar búsqueda"
            >
              <IconX size={16} />
            </button>
          )}
          <button
            type="button"
            className={`pp-icon-btn pp-mic ${escuchando ? "escuchando" : ""}`}
            onClick={activarVoz}
            title="Buscar por voz"
            aria-label="Buscar por voz"
          >
            <IconMic size={18} />
          </button>
        </div>

        <FiltroSelect
          label="Tipo de producto"
          opciones={OPCIONES_TIPO}
          value={tipoProducto}
          onChange={setTipoProducto}
        />

        <CategoriaCombo
          categorias={categorias}
          value={categoria}
          onChange={setCategoria}
        />

        <FiltroSelect
          label="Stock"
          opciones={OPCIONES_STOCK}
          value={stock}
          onChange={setStock}
        />

        {hayFiltros && (
          <button type="button" className="pp-btn pp-btn-ghost" onClick={limpiarFiltros}>
            <IconX size={16} />
            <span>Limpiar</span>
          </button>
        )}
      </section>

      {mensajeResultados && (
        <div className="pp-resultados" role="status">
          {mensajeResultados}
        </div>
      )}

      <PaginationComponent
        currentPage={paginaSegura}
        totalPages={totalPages}
        itemsPerPage={itemsPerPage}
        totalItems={totalProductos}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={(newLimit) => {
          setItemsPerPage(newLimit);
          setCurrentPage(1);
        }}
        position="top"
        isSticky={true}
      />

      {puedeExportar && productos.length > 0 && (
        <div className="pp-selbar">
          <div className="pp-selbar-left">
            <label className="pp-check">
              <input
                type="checkbox"
                checked={paginaMarcada}
                onChange={togglePagina}
              />
              <span className="pp-check-box" />
              <span>Marcar esta página</span>
            </label>

            <div className="pp-rango">
              <input
                type="text"
                inputMode="numeric"
                placeholder={`Páginas: 1-3, 5 (de ${totalPages})`}
                value={rangoPaginas}
                onChange={(e) =>
                  setRangoPaginas(e.target.value.replace(/[^0-9,\-\s]/g, ""))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") marcarPaginas();
                }}
                disabled={marcandoPaginas}
              />
              <button
                type="button"
                className="pp-btn pp-btn-secondary"
                onClick={marcarPaginas}
                disabled={marcandoPaginas || !rangoPaginas.trim()}
              >
                {marcandoPaginas ? (
                  <span className="pp-spinner" />
                ) : (
                  <IconLayers size={16} />
                )}
                <span>{marcandoPaginas ? "Marcando…" : "Marcar páginas"}</span>
              </button>
            </div>
          </div>

          {totalSeleccionados > 0 && (
            <button
              type="button"
              className="pp-btn pp-btn-ghost"
              onClick={() => setSeleccionados({})}
            >
              <IconX size={16} />
              <span>Quitar selección ({totalSeleccionados})</span>
            </button>
          )}
        </div>
      )}
      {/* Estado: error */}
      {error && !loading && (
        <div className="pp-estado" role="alert">
          <span className="pp-estado-icono pp-estado-error">
            <IconAlert size={28} />
          </span>
          <h3>No se pudieron cargar los productos</h3>
          <p>Revisa tu conexión e inténtalo de nuevo.</p>
          <button type="button" className="pp-btn pp-btn-primary" onClick={cargarProductos}>
            <IconRefresh />
            <span>Reintentar</span>
          </button>
        </div>
      )}

      {/* Estado: vacío */}
      {!loading && !error && productos.length === 0 && (
        <div className="pp-estado">
          <span className="pp-estado-icono">
            <IconBox size={28} />
          </span>
          <h3>Sin resultados</h3>
          <p>
            {hayFiltros
              ? "Ningún producto coincide con los filtros aplicados."
              : "Aún no hay productos registrados."}
          </p>
          {hayFiltros && (
            <button type="button" className="pp-btn pp-btn-secondary" onClick={limpiarFiltros}>
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {/* Grilla */}
      {(primeraCarga || productos.length > 0) && (
        <div className={`pp-grid ${loading && !primeraCarga ? "recargando" : ""}`}>
          {primeraCarga
            ? Array.from({ length: Math.min(itemsPerPage, 8) }).map((_, i) => (
                <ProductoSkeleton key={i} />
              ))
            : productos.map((p) => {
                const stockTotal = Number(p.stock_total ?? 0);
                const variantes = Array.isArray(p.variantes)
                  ? p.variantes.filter((v) => v && v.codigo_modelo)
                  : [];

                return (
                  <article
                    key={p.id}
                    id={`producto-${p.id}`}
                    className={`pp-card ${seleccionados[p.id] ? "seleccionada" : ""}`}
                  >
                    <div className="pp-card-media">
                  {puedeExportar && (
                    <label
                      className="pp-check pp-check-card"
                      title="Seleccionar para exportar"
                    >
                      <input
                        type="checkbox"
                        checked={!!seleccionados[p.id]}
                        onChange={() => toggleSeleccion(p)}
                      />
                      <span className="pp-check-box" />
                    </label>
                  )}
                      {p.imagen ? (
                        <img
                          src={resolveImageUrl(p.imagen)}
                          alt={p.codigo || "Producto"}
                          loading="lazy"
                        />
                      ) : (
                        <div className="pp-noimg">
                          <IconBox size={34} />
                          <span>Sin imagen</span>
                        </div>
                      )}

                      {p.es_catalogo === 1 && (
                        <span className="pp-badge">
                          <IconLayers size={14} />
                          Con variantes
                        </span>
                      )}
                    </div>

                    <div className="pp-card-body">
                      <h3 className="pp-code">{p.codigo_modelo || p.codigo || "—"}</h3>

                      {(p.modelo || p.marca) && (
                        <p className="pp-meta">
                          {[p.modelo, p.marca].filter(Boolean).join(" · ")}
                        </p>
                      )}

                      <p className="pp-desc">{p.descripcion}</p>

                      {p.es_catalogo === 1 && variantes.length > 0 && (
                        <ul className="pp-variantes">
                          {variantes.slice(0, 4).map((v) => (
                            <li key={v.id}>
                              <span className="pp-variante-codigo">{v.codigo_modelo}</span>
                              <span className={`pp-variante-stock ${v.stock > 0 ? "ok" : "zero"}`}>
                                {v.stock}
                              </span>
                            </li>
                          ))}
                          {variantes.length > 4 && (
                            <li className="pp-variantes-mas">+{variantes.length - 4} más</li>
                          )}
                        </ul>
                      )}
                    </div>

                    <footer className="pp-card-foot">
                      <span className={`pp-stock ${stockTotal > 0 ? "ok" : "zero"}`}>
                        {stockTotal > 0 ? `Stock: ${stockTotal}` : "Sin stock"}
                      </span>

                      <AccionesProducto
                        producto={p}
                        categorias={categorias}
                        onActualizado={cargarProductos}
                        rutaDetalle={rutaDetalle(p.id)}
                      />
                    </footer>
                  </article>
                );
              })}
        </div>
      )}
            {mostrarCrear && (
        <CrearProducto
          onCerrar={() => setMostrarCrear(false)}
          onGuardado={() => {
            setMostrarCrear(false);
            cargarProductos();
          }}
        />
      )}
    </div>
  );
}