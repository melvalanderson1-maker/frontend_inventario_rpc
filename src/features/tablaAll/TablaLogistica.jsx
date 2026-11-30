import React from "react";
import TablaMovimientos from "./TablaMovimientos";

const FILTROS = [
  { key: "pendientes", label: "Pendientes", estados: "PENDIENTE_LOGISTICA", tono: "amarillo" },
  { key: "validados", label: "Validados", estados: "VALIDADO_LOGISTICA", tono: "verde" },
  { key: "rechazados", label: "Rechazados", estados: "RECHAZADO_LOGISTICA", tono: "rojo" },
];

export default function TablaLogistica(props) {
  return <TablaMovimientos titulo="" filtros={FILTROS} logistica {...props} />;
}