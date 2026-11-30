import React from "react";
import TablaMovimientos from "./TablaMovimientos";

const FILTROS = [
  {
    key: "todos",
    label: "Todos",
    estados:
      "PENDIENTE_LOGISTICA,VALIDADO_LOGISTICA,RECHAZADO_LOGISTICA,APROBADO_FINAL,RECHAZADO_CONTABILIDAD,PENDIENTE_CONTABILIDAD",
  },
  { key: "pendientes", label: "Pendientes", estados: "PENDIENTE_LOGISTICA,PENDIENTE_CONTABILIDAD", tono: "amarillo" },
  { key: "validados", label: "Validados", estados: "VALIDADO_LOGISTICA,APROBADO_FINAL", tono: "verde" },
  { key: "rechazados", label: "Rechazados", estados: "RECHAZADO_LOGISTICA,RECHAZADO_CONTABILIDAD", tono: "rojo" },
];

export default function TablaHistorialCompleto({ titulo = "", ...props }) {
  return <TablaMovimientos titulo={titulo} filtros={FILTROS} {...props} />;
}