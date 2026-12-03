import React, { useEffect, useRef } from "react";
import "./NavidadMarquee.css";

/* ==================================================================
   ILUSTRACIONES (solo cuatro, vector plano azul marino + rojo)
   Heredan color de las variables CSS --nv-azul / --nv-rojo
================================================================== */

/* ---------- Hoja de acebo (contorno dentado) ---------- */
const HOJA = (() => {
  const N = 9;
  const der = [];
  const izq = [];
  for (let i = 1; i < N; i++) {
    const t = i / N;
    const y = -32 + 64 * t;
    const w = 15 * Math.sin(Math.PI * t) * (i % 2 ? 1.3 : 0.74);
    der.push([w, y]);
    izq.push([-w, y]);
  }
  const P = [[0, -35], ...der, [0, 35], ...izq.reverse()];
  return "M" + P.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L") + " Z";
})();

const Hoja = ({ tf }) => (
  <g transform={tf}>
    <path d={HOJA} className="nv-azul" strokeLinejoin="round" />
    <path d="M0 -28 L0 30" className="nv-vena" />
  </g>
);

const Baya = ({ cx, cy, r, borde }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} className="nv-relleno-rojo" stroke={borde ? "#fff" : "none"} strokeWidth="1.6" />
    <circle cx={cx - r * 0.35} cy={cy - r * 0.38} r={r * 0.24} fill="#fff" opacity="0.7" />
  </g>
);

/* ---------- Acebo: tres hojas y bayas ---------- */
const Acebo = () => (
  <svg className="nv-img nv-acebo" viewBox="0 0 110 96" aria-hidden="true">
    <Hoja tf="translate(33 56) rotate(-62)" />
    <Hoja tf="translate(77 56) rotate(62)" />
    <Hoja tf="translate(55 40)" />
    <Baya cx={47} cy={70} r={10} />
    <Baya cx={64} cy={68} r={10} />
    <Baya cx={56} cy={82} r={8.5} />
  </svg>
);

/* ---------- Reno en salto (silueta) ---------- */
const Ciervo = ({ espejo }) => (
  <svg className={`nv-img nv-ciervo ${espejo ? "nv-espejo" : ""}`} viewBox="0 -6 120 96" aria-hidden="true">
    <g className="nv-trazo-azul nv-pata">
      <path d="M76 56 C84 58 92 58 102 54" />
      <path d="M70 58 C78 64 88 68 98 66" />
      <path d="M32 54 C24 58 14 60 6 56" />
      <path d="M38 58 C30 66 20 70 10 70" />
    </g>
    <path className="nv-azul" d="M26 50 C30 40 46 36 62 38 C74 40 82 44 84 50 C85 56 78 60 66 60 C50 62 34 60 28 56 C25 54 25 52 26 50 Z" />
    <path className="nv-azul" d="M70 42 C76 36 82 28 84 20 L95 24 C94 34 90 44 82 54 L72 54 Z" />
    <path className="nv-azul" d="M84 20 C85 14 92 11 99 14 L110 20 C112 22 111 25 108 26 L98 27 C92 28 88 26 84 20 Z" />
    <path className="nv-azul" d="M88 14 L83 6 L93 11 Z" />
    <path className="nv-azul" d="M26 48 L19 43 L24 53 Z" />
    <circle cx="95" cy="18.5" r="1.2" fill="#fff" />
    <g className="nv-trazo-azul nv-asta">
      <path d="M93 12 C92 4 86 0 80 1" />
      <path d="M91 6 L86 8" />
      <path d="M89 2.5 L88 -2" />
      <path d="M97 13 C100 5 98 -1 94 -4" />
      <path d="M98.5 6 L103 4" />
      <path d="M97 1 L100 -2" />
    </g>
  </svg>
);

/* ---------- Estrella roja de ocho puntas ---------- */
const Chispa = () => (
  <svg className="nv-img nv-chispa" viewBox="0 0 40 40" aria-hidden="true">
    {[0, 90, 180, 270].map((r) => (
      <polygon key={r} points="20,1 21.9,18.1 18.1,18.1" className="nv-relleno-rojo" transform={`rotate(${r} 20 20)`} />
    ))}
    {[45, 135, 225, 315].map((r) => (
      <polygon key={r} points="20,8 21.3,18.4 18.7,18.4" className="nv-relleno-rojo" transform={`rotate(${r} 20 20)`} />
    ))}
    <circle cx="20" cy="20" r="2.6" className="nv-relleno-rojo" />
  </svg>
);

/* ---------- Cinta con texto curvo y acebo en los extremos ---------- */
const Extremo = () => (
  <g>
    <Hoja tf="translate(26 38) rotate(-78) scale(0.68)" />
    <Hoja tf="translate(46 26) rotate(-18) scale(0.6)" />
    <Baya cx={42} cy={38} r={7} borde />
    <Baya cx={54} cy={45} r={7} borde />
  </g>
);

const Cinta = ({ texto }) => (
  <svg className="nv-img nv-cinta" viewBox="-8 -6 346 96" aria-hidden="true">
    <path d="M4 30 L64 30 L64 74 L4 74 L22 52 Z" className="nv-cola" />
    <path d="M326 30 L266 30 L266 74 L326 74 L308 52 Z" className="nv-cola" />
    <path d="M44 56 L64 74 L64 52 Z" className="nv-pliegue" />
    <path d="M286 56 L266 74 L266 52 Z" className="nv-pliegue" />
    <path d="M42 14 Q165 30 288 14 L288 56 Q165 72 42 56 Z" className="nv-relleno-rojo" />
    <path id="nv-arco" d="M62 45 Q165 61 268 45" fill="none" />
    <text className="nv-cinta-t">
      <textPath href="#nv-arco" startOffset="50%" textAnchor="middle">
        {texto}
      </textPath>
    </text>
    <Extremo />
    <g transform="translate(330 0) scale(-1 1)">
      <Extremo />
    </g>
  </svg>
);

/* ==================================================================
   COMPONENTE
   - Movimiento por requestAnimationFrame (px/s constantes).
   - Cada elemento se desvanece (opacidad + desenfoque suave) según su
     posición: aparece al entrar por la derecha y se disuelve al salir
     por la izquierda.
   - El ciclo reinicia solo cuando todo el mensaje salió.
   - Las letras llevan nieve cayendo en su interior (ver el CSS).
================================================================== */
export default function NavidadMarquee({ velocidad = 120, prefijo = "El área de TI te desea" }) {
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
        if (x < -anchoP) x = anchoC + anchoC * 0.2; // breve respiro antes de repetir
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
        <span className="nv-it"><Ciervo espejo /></span>
        {prefijo && <span className="nv-it nv-t nv-pre">{prefijo}</span>}
        <span className="nv-it nv-t nv-clave nv-feliz">¡Feliz</span>
        <span className="nv-it nv-t nv-clave nv-navidad">Navidad</span>
        <span className="nv-it"><Chispa /></span>
        <span className="nv-it"><Cinta texto="Y Próspero" /></span>
        <span className="nv-it nv-t nv-ano">Año</span>
        <span className="nv-it nv-t nv-nuevo">Nuevo!</span>
        <span className="nv-it"><Acebo /></span>
      </div>
    </div>
  );
}