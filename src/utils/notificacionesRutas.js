// ⚠️ Si tu ruta del detalle es otra, cámbiala solo aquí
const DETALLE = (id) => `/app/producto/${id}`;

// Pestaña que debe abrir cada tipo según el rol de QUIEN recibe la notificación.
// Si la pestaña no existe para ese rol, ProductoDetalle abre "historial".
const TAB = {
  MOV_ENTRADA_CREADA: (rol) => (rol === "ADMIN_MAX" ? "logistica" : "pendientes"),
  MOV_SALIDA_CREADA: (rol) => (rol === "ADMIN_MAX" ? "logistica" : "pendientes"),
  MOV_CORREGIDO_COMPRAS: (rol) => (rol === "ADMIN_MAX" ? "logistica" : "pendientes"),
  MOV_REENVIADO_COMPRAS: (rol) => (rol === "ADMIN_MAX" ? "logistica" : "pendientes"),
  MOV_SALDO_INICIAL_CREADO: (rol) =>
    rol === "ADMIN_LOGISTICA" ? "pendientes" : rol === "ADMIN_MAX" ? "logistica" : "historial",

  MOV_VALIDADO_LOGISTICA: (rol) =>
    rol === "ADMIN_CONTABILIDAD" ? "pendientes"
    : rol === "ADMIN_COMPRAS" ? "aprobados"
    : rol === "ADMIN_MAX" ? "contabilidad"
    : "historial",
  MOV_CORREGIDO_LOGISTICA: (rol) =>
    rol === "ADMIN_CONTABILIDAD" ? "pendientes" : rol === "ADMIN_MAX" ? "contabilidad" : "historial",
  MOV_RECHAZADO_LOGISTICA: (rol) =>
    rol === "ADMIN_COMPRAS" ? "rechazados" : rol === "ADMIN_MAX" ? "logistica" : "historial",

  MOV_APROBADO_FINAL: (rol) =>
    rol === "ADMIN_COMPRAS" ? "finalizados"
    : rol === "ADMIN_LOGISTICA" ? "estado_contabilidad"
    : rol === "ADMIN_VENTAS" ? "validados_contabilidad"
    : rol === "ADMIN_MAX" ? "contabilidad"
    : "historial",
  MOV_RECHAZADO_CONTABILIDAD: (rol) =>
    rol === "ADMIN_LOGISTICA" ? "estado_contabilidad" : "historial",
  MOV_DERIVADO_COMPRAS: () => "historial",

  CAMBIO_ALMACEN_CREADO: () => "cambios_almacen",
  CAMBIO_ALMACEN_VALIDADO: () => "cambios_almacen",
  CAMBIO_ALMACEN_RECHAZADO: () => "cambios_almacen",
  CAMBIO_ALMACEN_REABIERTO: () => "cambios_almacen",

  STOCK_EMPRESA_MODIFICADO: () => "stock_empresa",
};

// Devuelve la ruta, o null si no hay a dónde ir (producto eliminado)
export function rutaNotificacion(n, rol) {
  if (!n.producto_id) return null;
  const q = new URLSearchParams();
  q.set("tab", (TAB[n.tipo] || (() => "historial"))(rol));
  if (n.variante_id) q.set("variante", n.variante_id);
  return `${DETALLE(n.producto_id)}?${q.toString()}`;
}