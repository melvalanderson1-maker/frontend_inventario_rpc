import { useContext, useMemo, useCallback } from "react";
import { AuthContext } from "../context/AuthContext";
import { PERMISOS_POR_ROL, API_BASE_POR_ROL, API_FLUJO_POR_ROL } from "./permissions";

export function usePermissions() {
  const { usuario } = useContext(AuthContext);
  const rol = String(usuario?.rol || "").trim().toUpperCase();

  const set = useMemo(() => new Set(PERMISOS_POR_ROL[rol] || []), [rol]);

  // can("productos:crear")  |  can(["a","b"]) → true si tiene AL MENOS uno
  const can = useCallback(
    (permiso) => {
      if (!permiso) return true;
      if (set.has("*")) return true;
      const lista = Array.isArray(permiso) ? permiso : [permiso];
      return lista.some((p) => set.has(p));
    },
    [set]
  );

  return {
  can, rol, usuario,
  apiBase: API_BASE_POR_ROL[rol] || "",
  apiFlujo: API_FLUJO_POR_ROL[rol] || API_BASE_POR_ROL[rol] || "",
};
}