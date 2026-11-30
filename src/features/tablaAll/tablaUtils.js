
export const formatPrecio = (precio) => {
  if (precio === null || precio === undefined || precio === "") return "-";

  const n = Number(precio);
  if (isNaN(n)) return "-";

  // Mínimo 2 decimales; si hay más dígitos significativos, se muestran (hasta 8)
  const [entero, dec = ""] = n.toFixed(8).split(".");
  const decimales = dec.replace(/0+$/, "").padEnd(2, "0");
  return `S/ ${entero}.${decimales}`;
};

export const formatPrecio4 = (precio) => {
  if (precio === null || precio === undefined || precio === "") return "-";

  const n = Number(precio);
  return isNaN(n) ? "-" : n.toFixed(4);
};



export const formatFecha = (valor) => {
  if (!valor) return "-";

  let fecha;

  if (valor instanceof Date) {
    fecha = valor;
  } else {
    let texto = String(valor).trim();

    // Las fechas de MySQL sin zona horaria se reciben en UTC.
    if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}$/.test(texto)) {
      texto = texto.replace(" ", "T") + "Z";
    }

    fecha = new Date(texto);
  }

  if (isNaN(fecha.getTime())) return "-";

  return new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  })
    .format(fecha)
    .replace(/[\u202f\u00a0]/g, " ")
    .replace(/([ap])\.\s?m\./gi, "$1.m.");
};



export const getRowClass = (tipo) => {
  if (!tipo) return "";

  const t = tipo.toLowerCase();

  if (t.includes("entrada")) return "row-entrada";
  if (t.includes("salida")) return "row-salida";
  if (t.includes("ajuste")) return "row-ajuste";

  return "";
};

export const cortar = (text, n = 36) => {
  if (!text) return "-";

  return text.length > n ? text.slice(0, n) + "…" : text;
};

export const costoMovimiento = (r) =>
  r.tipo_movimiento === "salida" ? r.costo_anterior : r.precio;

export const valorizado = (r) => {
  // El valor exacto ya viene calculado por el backend: no recalcular
  if (r.valor_stock_resultante != null && r.valor_stock_resultante !== "") {
    return formatPrecio(r.valor_stock_resultante);
  }

  // Respaldo para registros antiguos sin valor guardado
  if (r.stock_resultante == null || r.costo_promedio_resultante == null) {
    return "-";
  }

  return formatPrecio(
    Number(r.stock_resultante) * Number(r.costo_promedio_resultante)
  );
};

export const filtrarRows = (rows, filtro) => {
  const texto = (filtro || "").toLowerCase().trim();

  if (!texto) return rows;

  return rows.filter((r) =>
    Object.values(r)
      .filter(Boolean)
      .some((campo) =>
        campo.toString().toLowerCase().includes(texto)
      )
  );
};
// Estado del movimiento (o del cambio de almacén) → pestaña del detalle de producto
const TAB_POR_ESTADO = {
  PENDIENTE_LOGISTICA: "pendientes",
  RECHAZADO_LOGISTICA: "rechazados",
  VALIDADO_LOGISTICA: "aprobados",
  PENDIENTE_CONTABILIDAD: "aprobados",
  APROBADO_FINAL: "finalizados",
  RECHAZADO_CONTABILIDAD: "aprobados",
  // cambios de almacén
  PENDIENTE_SALIDA: "cambios_almacen",
  PENDIENTE_INGRESO: "cambios_almacen",
  COMPLETADO: "cambios_almacen",
  RECHAZADO: "cambios_almacen",
};

// Para ADMIN_CONTABILIDAD las pestañas del detalle son otras
const TAB_CONTABILIDAD_POR_ESTADO = {
  VALIDADO_LOGISTICA: "pendientes",
  PENDIENTE_CONTABILIDAD: "pendientes",
  APROBADO_FINAL: "aprobados",
  RECHAZADO_CONTABILIDAD: "rechazados",
};

export const tabPorEstado = (estado, rol) =>
  (rol === "ADMIN_CONTABILIDAD" && TAB_CONTABILIDAD_POR_ESTADO[estado]) ||
  TAB_POR_ESTADO[estado] ||
  "historial";

export const linkProducto = (r, rol) =>
  `/app/producto/${r.producto_id}?tab=${tabPorEstado(r.estado, rol)}`;