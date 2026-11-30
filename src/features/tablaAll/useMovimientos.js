import { useEffect, useRef, useState } from "react";
import api from "../../api/api";
import { usePermissions } from "../../auth/usePermissions";
import useRealtime from "../../hooks/useRealtime";

/**
 * Con productoId  -> GET {apiBase}/movimientos?productoId=...   (estadosProducto)
 * Sin productoId  -> GET {apiBase}/movimientos/todos            (estadosGlobal)
 */
export default function useMovimientos({ productoId, estadosProducto, estadosGlobal }) {
  const { apiBase } = usePermissions();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tick, setTick] = useState(0);
  const silencioso = useRef(false); // true = recarga sin mostrar "cargando"

  useEffect(() => {
    if (!apiBase) return;
    let vivo = true;
    const esSilencioso = silencioso.current;
    silencioso.current = false;

    if (!esSilencioso) setLoading(true);

    const peticion = productoId
      ? api.get(`${apiBase}/movimientos`, {
          params: { productoId, estados: estadosProducto },
        })
      : api.get(`${apiBase}/movimientos/todos`, {
          params: { estados: estadosGlobal },
        });

    peticion
      .then((res) => vivo && setRows(Array.isArray(res.data) ? res.data : []))
      .catch(() => {
        // si falla una recarga silenciosa, no borres lo que ya se ve
        if (vivo && !esSilencioso) setRows([]);
      })
      .finally(() => vivo && setLoading(false));

    return () => {
      vivo = false;
    };
  }, [apiBase, productoId, estadosProducto, estadosGlobal, tick]);

  const recargar = (silent = false) => {
    silencioso.current = silent === true;
    setTick((t) => t + 1);
  };

  useRealtime(["movimientos:cambio", "stock:cambio"], () => {
    console.log("🔄 recarga realtime:", productoId || "global", estadosProducto, estadosGlobal);
    recargar(true);
  });

  return { rows, loading, recargar };
}