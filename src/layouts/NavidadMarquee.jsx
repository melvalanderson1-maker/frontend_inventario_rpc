import React, { useEffect, useRef } from "react";
import "./NavidadMarquee.css";

/* ---------- Estrella amarilla pequeña (5 puntas) ---------- */
const Estrella = ({ cls = "" }) => (
  <svg className={`nv-img nv-estrella ${cls}`} viewBox="0 0 24 24" aria-hidden="true">
    <polygon points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6" />
  </svg>
);

/* ---------- Destello de 4 puntas ---------- */
const Destello = ({ cls = "" }) => (
  <svg className={`nv-img nv-destello ${cls}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 0 C12.8 7 17 11.2 24 12 C17 12.8 12.8 17 12 24 C11.2 17 7 12.8 0 12 C7 11.2 11.2 7 12 0Z" />
  </svg>
);

/* ---------- Papá Noel (vector plano, animado por CSS) ---------- */
const Noel = () => (
  <svg className="nv-noel" viewBox="0 0 84 84" aria-hidden="true">
    {/* cuerpo que sube y baja */}
    <g className="nv-n-cuerpo">
      {/* brazo que saluda (detrás del cuerpo) */}
      <g className="nv-n-brazo">
        <rect x="58" y="42" width="10" height="26" rx="5" className="nv-n-rojo" />
        <circle cx="63" cy="42" r="5.2" className="nv-n-blanco" />
      </g>

      {/* abrigo */}
      <path d="M12 84 C12 64 25 57 40 57 C55 57 68 64 68 84 Z" className="nv-n-rojo" />
      <path d="M30 58 C35 63 45 63 50 58 L50 62 C45 67 35 67 30 62 Z" className="nv-n-blanco" />
      <circle cx="40" cy="73" r="1.7" className="nv-n-oro" />
      <circle cx="40" cy="79" r="1.7" className="nv-n-oro" />

      {/* cara */}
      <circle cx="40" cy="38" r="13" className="nv-n-piel" />
      <circle cx="32.5" cy="42" r="2.6" className="nv-n-mejilla" />
      <circle cx="47.5" cy="42" r="2.6" className="nv-n-mejilla" />
      <circle cx="40" cy="41" r="2.3" className="nv-n-nariz" />
      <circle cx="35" cy="35.5" r="1.4" className="nv-n-ojo" />
      <circle cx="45" cy="35.5" r="1.4" className="nv-n-ojo" />

      {/* barba y bigote */}
      <path
        d="M27 40 C27 55 34 63 40 63 C46 63 53 55 53 40 C49 46 45 47 40 47 C35 47 31 46 27 40 Z"
        className="nv-n-blanco"
      />
      <ellipse cx="35.5" cy="45.5" rx="5" ry="2.8" className="nv-n-blanco" transform="rotate(12 35.5 45.5)" />
      <ellipse cx="44.5" cy="45.5" rx="5" ry="2.8" className="nv-n-blanco" transform="rotate(-12 44.5 45.5)" />

      {/* gorro */}
      <path d="M26 30 C26 16 36 9 47 10 C57 11 64 19 65 32 L26 30 Z" className="nv-n-rojo" />
      <rect x="24.5" y="27.5" width="31" height="7.5" rx="3.75" className="nv-n-blanco" />

      {/* pompón que se balancea */}
      <circle cx="65" cy="34" r="4.6" className="nv-n-blanco nv-n-pompon" />
    </g>
  </svg>
);

/* ---------- Texto letra por letra (para la ola y el brillo) ---------- */
const Letras = ({ texto }) =>
  texto.split("").map((ch, i) => (
    <span key={i} className="nv-l" style={{ "--i": i }}>
      {ch === " " ? "\u00A0" : ch}
    </span>
  ));

export default function NavidadMarquee({ velocidad = 110, prefijo = "El área de TI te desea" }) {
  const contRef = useRef(null);
  const pistaRef = useRef(null);

  useEffect(() => {
    const c = contRef.current;
    const p = pistaRef.current;
    if (!c || !p) return undefined;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      c.classList.add("nv-quieto");
      return undefined;
    }

    const items = Array.from(p.children);
    let medidas = [];
    let anchoC = 0;
    let anchoP = 0;
    let x = 0;
    let pausa = false;
    let ultimo = 0;
    let raf = 0;

    const medir = () => {
      anchoC = c.clientWidth;
      anchoP = p.scrollWidth;
      medidas = items.map((el) => ({ el, izq: el.offsetLeft, ancho: el.offsetWidth }));
    };

    const suave = (v) => {
      const t = v < 0 ? 0 : v > 1 ? 1 : v;
      return t * t * (3 - 2 * t);
    };

    const pintar = () => {
      p.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      const zona = Math.max(100, anchoC * 0.16);
      for (let i = 0; i < medidas.length; i++) {
        const m = medidas[i];
        const izq = x + m.izq;
        const der = izq + m.ancho;
        const o = Math.min(suave((anchoC - izq) / zona), suave(der / zona));
        m.el.style.opacity = o.toFixed(3);
        m.el.style.filter = o > 0.985 ? "none" : `blur(${((1 - o) * 4).toFixed(2)}px)`;
      }
    };

    const tick = (t) => {
      const dt = Math.min(0.05, (t - ultimo) / 1000 || 0);
      ultimo = t;
      if (!pausa) {
        x -= velocidad * dt;
        if (x < -anchoP) x = anchoC + anchoC * 0.2;
      }
      pintar();
      raf = requestAnimationFrame(tick);
    };

    const alEntrar = () => (pausa = true);
    const alSalir = () => (pausa = false);

    medir();
    x = anchoC;
    pintar();
    raf = requestAnimationFrame(tick);

    const ro = new ResizeObserver(medir);
    ro.observe(c);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
    c.addEventListener("mouseenter", alEntrar);
    c.addEventListener("mouseleave", alSalir);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      c.removeEventListener("mouseenter", alEntrar);
      c.removeEventListener("mouseleave", alSalir);
    };
  }, [velocidad]);

  return (
    <div className="nv" ref={contRef} role="img" aria-label={`${prefijo} ¡Feliz Navidad y próspero Año Nuevo!`}>
      <div className="nv-pista" ref={pistaRef} aria-hidden="true">
        <span className="nv-it"><Noel /></span>
        <span className="nv-it"><Estrella cls="nv-e3" /></span>
        {prefijo && <span className="nv-it"><span className="nv-pre"><Letras texto={prefijo} /></span></span>}
        <span className="nv-it"><Estrella cls="nv-e1" /></span>

        <span className="nv-it nv-clave"><span className="nv-t nv-c-azul">¡Feliz</span></span>
        <span className="nv-it nv-clave"><span className="nv-t nv-c-vino">Navidad</span></span>
        <span className="nv-it"><Destello cls="nv-d2" /></span>

        <span className="nv-it"><span className="nv-t nv-c-medio">Y Próspero</span></span>
        <span className="nv-it"><span className="nv-t nv-c-azul">Año</span></span>
        <span className="nv-it"><span className="nv-t nv-c-vino">Nuevo!</span></span>
        <span className="nv-it"><Estrella cls="nv-e2" /></span>
      </div>
    </div>
  );
}