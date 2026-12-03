import React, { useEffect, useRef, useState } from "react";
import { socket, asegurarSocket } from "../socket";
import useTheme from "../hooks/useTheme";
import "./Topbar.css";
import api from "../api/api";
import NavidadMarquee from "./NavidadMarquee";
import { useNavigate } from "react-router-dom";
import { rutaNotificacion } from "../utils/notificacionesRutas";
import {
  sonarNotificacion,
  sonidoActivo,
  setSonidoActivo,
} from "../utils/sonidoNotificacion";
import { usePermissions } from "../auth/usePermissions.js";

const ICONS = {
  menu: "M4 7h16M4 12h16M4 17h16",
  bell: "M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0",
  moon: "M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z",
  sun: "M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  volumeOn: "M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 010 7M19 5a9 9 0 010 14",
  volumeOff: "M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6",
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

const formatoFecha = (f) => {
  const d = new Date(f);
  const hoy = d.toDateString() === new Date().toDateString();
  return d.toLocaleString("es-PE", {
    timeZone: "America/Lima",
    ...(hoy ? {} : { day: "2-digit", month: "short" }),
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function Topbar({ menuOpen, setMenuOpen }) {
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const { rol } = usePermissions();
  const [abierto, setAbierto] = useState(false);
  const [items, setItems] = useState([]);
  const raiz = useRef(null);
  const vistas = useRef(new Set()); // ids ya conocidos: solo suena lo realmente nuevo
  const [sonido, setSonido] = useState(sonidoActivo());

  const alternarSonido = () => {
    const nuevo = !sonido;
    setSonidoActivo(nuevo);
    setSonido(nuevo);
    if (nuevo) sonarNotificacion(); // vista previa al activar
  };

  const noLeidas = items.filter((n) => !n.leida).length;

  const marcarLeidasServidor = () =>
    api.post("/api/notificaciones/leidas").catch((e) => {
      console.error(
        "❌ No se pudo marcar como leídas:",
        e?.response?.status,
        e?.response?.data || e.message
      );
    });

  const abrir = () => {
    setAbierto(true);
    marcarLeidasServidor(); // el número desaparece al abrir y queda guardado en la BD
  };

  const cerrar = () => {
    setAbierto(false);
    marcarLeidasServidor(); // por si llegó alguna mientras el panel estaba abierto
    setItems((prev) => prev.map((n) => ({ ...n, leida: 1 })));
  };

  const limpiar = () => {
    api.delete("/api/notificaciones").catch(() => {});
    setItems([]);
  };

  const irA = (n) => {
    const ruta = rutaNotificacion(n, rol);
    if (!ruta) return; // producto eliminado: no hay a dónde ir
    cerrar();
    navigate(ruta);
  };

  /* Historial + notificaciones en vivo dirigidas a este usuario */
  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await api.get("/api/notificaciones");
        data.forEach((n) => vistas.current.add(n.id));
        setItems(data);
      } catch (_) {}
    };

    const alLlegar = (n) => {
      if (vistas.current.has(n.id)) return; // ya la teníamos: sin sonido ni duplicado
      vistas.current.add(n.id);
      sonarNotificacion();
      setItems((prev) => [n, ...prev].slice(0, 30));
    };

    cargar();
    socket.on("notificacion:nueva", alLlegar);
    socket.on("connect", cargar); // al reconectar, recupera lo que se perdió
    asegurarSocket(); // si hubo login nuevo, reconecta con el token actual
    return () => {
      socket.off("notificacion:nueva", alLlegar);
      socket.off("connect", cargar);
    };
  }, []);

  /* Cerrar el panel al tocar fuera o con Escape */
  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => {
      if (raiz.current && !raiz.current.contains(e.target)) cerrar();
    };
    const tecla = (e) => {
      if (e.key === "Escape") cerrar();
    };
    document.addEventListener("mousedown", fuera);
    window.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fuera);
      window.removeEventListener("keydown", tecla);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto]);

  return (
    <header className={`tb ${menuOpen ? "" : "tb--full"}`}>
      <div className="tb-left">
        {!menuOpen && (
          <button
            type="button"
            className="tb-btn"
            onClick={() => setMenuOpen(true)}
            title="Mostrar menú"
            aria-label="Mostrar menú"
            aria-expanded="false"
          >
            <Icon name="menu" size={22} />
          </button>
        )}
      </div>

      <NavidadMarquee />

      <div className="tb-right">
        <button
          type="button"
          className="tb-btn"
          onClick={toggle}
          aria-pressed={dark}
          title={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          aria-label={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
        >
          <Icon name={dark ? "sun" : "moon"} />
        </button>

        <button
          type="button"
          className="tb-btn"
          onClick={alternarSonido}
          aria-pressed={!sonido}
          title={sonido ? "Silenciar notificaciones" : "Activar sonido de notificaciones"}
          aria-label={sonido ? "Silenciar notificaciones" : "Activar sonido de notificaciones"}
        >
          <Icon name={sonido ? "volumeOn" : "volumeOff"} />
        </button>

        <div className="tb-notif" ref={raiz}>
          <button
            type="button"
            className="tb-btn"
            onClick={() => (abierto ? cerrar() : abrir())}
            aria-label="Notificaciones"
            aria-haspopup="true"
            aria-expanded={abierto}
            title="Notificaciones"
          >
            <Icon name="bell" />
            {!abierto && noLeidas > 0 && (
              <span className="tb-badge">{noLeidas > 9 ? "9+" : noLeidas}</span>
            )}
          </button>

          {abierto && (
            <div className="tb-panel" role="dialog" aria-label="Notificaciones">
              <div className="tb-panel-head">
                <strong>Notificaciones</strong>
                {items.length > 0 && (
                  <button
                    type="button"
                    className="tb-link"
                    onClick={limpiar}
                  >
                    Limpiar
                  </button>
                )}
              </div>

              {items.length === 0 ? (
                <p className="tb-vacio">Sin notificaciones</p>
              ) : (
                <ul className="tb-lista">
                  {items.map((n) => {
                    const clicable = !!rutaNotificacion(n, rol);
                    return (
                      <li
                        key={n.id}
                        className={n.leida ? "" : "no-leida"}
                        onClick={clicable ? () => irA(n) : undefined}
                        onKeyDown={clicable ? (e) => e.key === "Enter" && irA(n) : undefined}
                        role={clicable ? "button" : undefined}
                        tabIndex={clicable ? 0 : undefined}
                        style={{ cursor: clicable ? "pointer" : "default" }}
                        title={clicable ? "" : "El producto ya no existe"}
                      >
                        <span>{n.mensaje}</span>
                        <small>{formatoFecha(n.fecha)}</small>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}