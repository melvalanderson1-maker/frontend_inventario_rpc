import React from "react";
import TablaMovimientos from "./TablaMovimientos";

const FILTROS = [
  { key: "pendientes", label: "Pendientes", estados: "VALIDADO_LOGISTICA", tono: "amarillo" },
  { key: "aprobados", label: "Aprobados", estados: "APROBADO_FINAL", tono: "verde" },
  { key: "rechazados", label: "Rechazados", estados: "RECHAZADO_CONTABILIDAD", tono: "rojo" },
];

export default function TablaContabilidad(props) {
  return <TablaMovimientos titulo="" filtros={FILTROS} {...props} />;
}