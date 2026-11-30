// ÚNICA fuente de verdad: qué puede hacer cada rol.
// Si mañana contabilidad necesita editar, agregas "productos:editar" aquí y listo.

const VER = [
  "dashboard:ver",
  "productos:ver",
  "movimientos:ver",
  "aprobaciones:ver",
  "reportes:ver",
];

export const PERMISOS_POR_ROL = {
  ADMIN_VENTAS: [...VER],

  ADMIN_COMPRAS: [
    ...VER,
    "productos:crear",
    "productos:editar",
    "productos:eliminar",
    "movimientos:entrada",
    "movimientos:salida",
    "movimientos:saldo_inicial",
    "movimientos:corregir_compras",
  ],

  ADMIN_LOGISTICA: [
    ...VER,
    "stock:modificar_empresa",
    "movimientos:validar_almacen",
    "movimientos:aprobar_logistica",
    "movimientos:rechazar_logistica",
    "movimientos:saldo_inicial",
    "movimientos:corregir_contabilidad",
  ],

  ADMIN_CONTABILIDAD: [
    ...VER,
    "productos:exportar",
    "movimientos:aprobar_final",
    "movimientos:rechazar_final",
    "historial:ver",
  ],

  ADMIN_MAX: ["*"], // todo, incluido "usuarios:gestionar"
};

export const API = {
  compras: "/api/compras",
  logistica: "/api/logistica",
  contabilidad: "/api/contabilidad",
};

// LECTURAS: productos, categorías, movimientos, stock, reportes
export const API_BASE_POR_ROL = {
  ADMIN_COMPRAS: API.compras,
  ADMIN_VENTAS: API.compras,        // ventas ya leía de /api/compras
  ADMIN_LOGISTICA: API.logistica,
  ADMIN_CONTABILIDAD: API.contabilidad,
  ADMIN_MAX: API.compras,
};

// FLUJO DE APROBACIÓN: validar, rechazar, cambios de almacén
export const API_FLUJO_POR_ROL = {
  ADMIN_LOGISTICA: API.logistica,
  ADMIN_CONTABILIDAD: API.contabilidad,
  ADMIN_MAX: API.logistica,
};

export const ROLES_INVENTARIO = Object.keys(PERMISOS_POR_ROL);