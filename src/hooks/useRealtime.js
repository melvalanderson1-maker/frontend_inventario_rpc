import { useEffect, useRef } from "react";
import { socket } from "../socket";

export default function useRealtime(eventos, recargar, espera = 300) {
  const ref = useRef(recargar);
  ref.current = recargar; // siempre la versión más reciente

  const clave = eventos.join(",");

  useEffect(() => {
    let timer;
    const handler = () => {
      clearTimeout(timer);
      timer = setTimeout(() => ref.current(), espera);
    };
    const lista = clave.split(",");
    lista.forEach((e) => socket.on(e, handler));
    return () => {
      clearTimeout(timer);
      lista.forEach((e) => socket.off(e, handler));
    };
  }, [clave, espera]);
}