// src/pages/HomePublica.jsx
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PublicHeader from "../components/layout/PublicHeader";
import PublicFooter from "../components/layout/PublicFooter";
import "./HomePublica.css";

/* ==============================
   Iconos (SVG de trazo, sin emojis)
============================== */
const ICONS = {
  arrow: "M5 12h14M13 6l6 6-6 6",
  chevL: "M15 6l-6 6 6 6",
  chevR: "M9 6l6 6-6 6",
  truck:
    "M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a1.8 1.8 0 100-3.6A1.8 1.8 0 007 19zM17 19a1.8 1.8 0 100-3.6 1.8 1.8 0 000 3.6z",
  shield: "M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6zM9 12l2 2 4-4",
  returnI: "M9 8L4 13l5 5M4 13h11a5 5 0 000-10h-2",
  headset:
    "M4 14v-2a8 8 0 0116 0v2M4 14h3v5H4zM17 14h3v5h-3zM20 19c0 1.5-2 2-5 2",
  tag: "M3 12V4h8l10 10-8 8zM7.5 8.5h.01",
  store: "M4 9l1.5-5h13L20 9M4 9h16M4 9v11h16V9M9 20v-6h6v6",
  box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
  leaf: "M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19c2-5 5-8 9-10",
  file: "M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.5-6 8-6s8 2 8 6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  quote:
    "M8 8c-2 0-4 1.5-4 4v4h5v-5H6c0-1.2.8-2 2-2zM18 8c-2 0-4 1.5-4 4v4h5v-5h-3c0-1.2.8-2 2-2z",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  globe:
    "M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
};

function Icon({ name, size = 22, className = "" }) {
  return (
    <svg
      className={`icon ${className}`}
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

/* Flecha dentro de un círculo: se usa en todos los botones */
function BtnArrow() {
  return (
    <span className="btn-arrow" aria-hidden="true">
      <Icon name="arrow" size={16} />
    </span>
  );
}

/* ==============================
   Datos
============================== */
const SLIDES = [
  {
    tag: "Catálogo 2026",
    title: "Todo para la limpieza de tu negocio, en un solo pedido",
    points: [
      { icon: "box", text: "Más de 500 productos de marcas reconocidas." },
      { icon: "truck", text: "Entrega garantizada y seguimiento en tiempo real." },
    ],
    primary: { label: "Ver catálogo", to: "/login" },
    secondary: { label: "Conocer más", href: "#nosotros" },
    image:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1000&q=80",
    alt: "Productos de limpieza GRUPO RPC",
  },
  {
    tag: "Venta al por mayor",
    title: "Precios de distribuidor con descuentos por volumen",
    points: [
      { icon: "tag", text: "Condiciones especiales para comercios y distribuidores." },
      { icon: "file", text: "Facturación electrónica y contratos formales." },
    ],
    primary: { label: "Solicitar precios", to: "/login" },
    secondary: { label: "Ver servicios", href: "#servicios" },
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=1000&q=80",
    alt: "Venta al por mayor",
  },
  {
    tag: "Venta al por menor",
    title: "Compra directa con entrega a domicilio",
    points: [
      { icon: "store", text: "Acceso para consumidores finales, sin mínimos de compra." },
      { icon: "clock", text: "Entregas en 24 a 48 horas en la mayoría de zonas." },
    ],
    primary: { label: "Comprar ahora", to: "/login" },
    secondary: { label: "Cómo funciona", href: "#servicios" },
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1000&q=80",
    alt: "Venta al por menor",
  },
  {
    tag: "Limpieza industrial",
    title: "Soluciones profesionales para industrias y empresas",
    points: [
      { icon: "shield", text: "Productos con estándares de calidad certificados." },
      { icon: "headset", text: "Asesoría técnica para elegir el producto adecuado." },
    ],
    primary: { label: "Explorar productos", to: "/login" },
    secondary: { label: "Ver categorías", href: "#categorias" },
    image: "/images/2.jpg",
    alt: "Limpieza industrial",
  },
  {
    tag: "Línea ecológica",
    title: "Productos eco amigables sin perder eficacia",
    points: [
      { icon: "leaf", text: "Fórmulas responsables con el medio ambiente." },
      { icon: "globe", text: "Cobertura de distribución en todo el país." },
    ],
    primary: { label: "Ver línea ecológica", to: "/login" },
    secondary: { label: "Conocer más", href: "#categorias" },
    image: "/images/6.jpg",
    alt: "Productos ecológicos",
  },
];

/* Franja dorada bajo el hero */
const STRIP = [
  { icon: "clock", text: "Entregas en 24 a 48 horas" },
  { icon: "shield", text: "Calidad certificada" },
  { icon: "file", text: "Factura electrónica" },
  { icon: "globe", text: "Cobertura nacional" },
];

const STATS = [
  { end: 10, suffix: "+", label: "Años de experiencia" },
  { end: 500, suffix: "+", label: "Productos en catálogo" },
  { end: 100, suffix: "%", label: "Satisfacción del cliente" },
];

const GUARANTEES = [
  {
    icon: "clock",
    title: "Entrega puntual",
    text: "Despachamos en el tiempo acordado y puedes seguir tu pedido en tiempo real.",
  },
  {
    icon: "shield",
    title: "Calidad certificada",
    text: "Cada producto cumple estándares de calidad nacionales e internacionales.",
  },
  {
    icon: "returnI",
    title: "Devoluciones simples",
    text: "Política flexible con reembolso garantizado si no quedas conforme.",
  },
  {
    icon: "headset",
    title: "Soporte técnico",
    text: "Asesoría especializada para elegir lo que tu operación realmente necesita.",
  },
];

const SERVICES = [
  {
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=700&q=80",
    alt: "Venta al por mayor",
    title: "Venta al por mayor",
    text: "Precios competitivos para distribuidores y comercios, con descuentos por volumen y condiciones especiales.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=700&q=80",
    alt: "Venta al por menor",
    title: "Venta al por menor",
    text: "Acceso directo para consumidores finales con entrega a domicilio y facilidades de pago.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=700&q=80",
    alt: "Distribución nacional",
    title: "Distribución nacional",
    text: "Cobertura en todo el territorio con logística optimizada y entregas garantizadas.",
  },
];

const CATEGORIES = [
  { img: "/images/1.jpg", name: "Limpieza del hogar" },
  { img: "/images/2.jpg", name: "Limpieza industrial" },
  { img: "/images/3.jpg", name: "Desinfectantes" },
  { img: "/images/4.jpg", name: "Accesorios de limpieza" },
  { img: "/images/6.jpg", name: "Productos ecológicos" },
  { img: "/images/7.jpg", name: "Tachos de basura" },
  { img: "/images/9.jpg", name: "Toallas" },
  { img: "/images/8.jpg", name: "Papel higiénico" },
  { img: "/images/10.jpg", name: "Paños de limpieza" },
  { img: "/images/11.jpg", name: "Dispensadores" },
  { img: "/images/12.jpg", name: "Escobas y recogedores" },
];

const REASONS = [
  {
    title: "Precios competitivos",
    text: "Los mejores precios del mercado y ofertas exclusivas para clientes frecuentes.",
  },
  {
    title: "Atención personalizada",
    text: "Asesores dedicados que entienden tus necesidades y ofrecen soluciones a medida.",
  },
  {
    title: "Entrega rápida",
    text: "Sistema logístico propio con entregas en 24 a 48 horas en la mayoría de zonas.",
  },
  {
    title: "Productos originales",
    text: "Distribuimos solo marcas reconocidas con certificaciones de calidad.",
  },
  {
    title: "Factura electrónica",
    text: "Procesos formalizados con facturación electrónica y contratos.",
  },
  {
    title: "Garantía de satisfacción",
    text: "Si no estás satisfecho, te devolvemos tu dinero sin preguntas.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Excelente servicio y productos de calidad. La entrega fue puntual y el precio muy competitivo.",
    name: "Susel Casimiro",
    role: "Gerente de empresa",
  },
  {
    quote: "GRUPO RPC nos ha abastecido durante años. Siempre cumplen con lo prometido.",
    name: "Carlos Rodríguez",
    role: "Distribuidora LimpiaTodo",
  },
  {
    quote:
      "Los productos son de primera calidad y el soporte post venta es excepcional.",
    name: "Ana López",
    role: "Clínica San José",
  },
];

/* ==============================
   Componentes auxiliares
============================== */
function CountUp({ end, suffix = "" }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      setValue(end);
      return undefined;
    }

    let raf;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const duration = 1400;
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          setValue(Math.round(end * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [end]);

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
}

function Pager({ current, total, onPrev, onNext, prevDisabled, nextDisabled, label }) {
  return (
    <div className="pager" role="group" aria-label={label}>
      <button
        type="button"
        className="pager-btn"
        onClick={onPrev}
        disabled={prevDisabled}
        aria-label="Anterior"
      >
        <Icon name="chevL" size={20} />
      </button>
      <span className="pager-count" aria-live="polite">
        {current} de {total}
      </span>
      <button
        type="button"
        className="pager-btn"
        onClick={onNext}
        disabled={nextDisabled}
        aria-label="Siguiente"
      >
        <Icon name="chevR" size={20} />
      </button>
    </div>
  );
}

/* ==============================
   Cinta de cine (marcas aliadas)
   Si alguna imagen no es .png, cambia su extensión aquí.
============================== */
const FILM_IMAGES = [
  "basa.jpg",
  "coste.png",
  "gloria.webp",
  "ebriel.png",
  "elite.png",
  "nestle.png",
  "maria.jpg",
  "kimberly.png",
  "paracas.png",
  "supremio.png",
  "c3.png",
  "supremio1.png",
].map((file) => `/images/${file}`);

function FilmStrip({ side }) {
  /* La lista se duplica para que el bucle no tenga saltos.
     La cinta derecha usa el orden inverso para no verse igual. */
  const base = side === "right" ? [...FILM_IMAGES].reverse() : FILM_IMAGES;
  const frames = [...base, ...base];

  return (
    <div className={`film film--${side}`} aria-hidden="true">
      <div className="film-track">
        {frames.map((src, i) => (
          <div className="film-frame" key={`${src}-${i}`}>
            <img src={src} alt="" loading="lazy" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==============================
   Pagina
   Fondos de ancho completo, intercalando el azul (degradado
   de la paleta) con blanco y amarillo muy claro:

   hero (azul) -> franja dorada -> nosotros (blanco)
   -> garantías (azul) -> servicios (blanco)
   -> categorías (azul) -> por qué (blanco)
   -> testimonios (azul) -> llamado final (amarillo claro)
============================== */
export default function HomePublica() {
  const rootRef = useRef(null);

  /* Hero carrusel */
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);

  const goTo = useCallback(
    (n) => setIndex((n + SLIDES.length) % SLIDES.length),
    []
  );

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || reduce) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 7000);
    return () => clearInterval(id);
  }, [paused]);

  const onTouchStart = (e) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 50) goTo(index + (dx < 0 ? 1 : -1));
    touchX.current = null;
  };

  /* Carrusel de categorías */
  const trackRef = useRef(null);
  const [page, setPage] = useState({ current: 1, total: 1 });

  const getStep = () => {
    const el = trackRef.current;
    if (!el) return 1;
    const card = el.querySelector(".cat-card");
    if (!card) return 1;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    return card.offsetWidth + gap;
  };

  const updatePage = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const step = getStep();
    const max = el.scrollWidth - el.clientWidth;
    const total = max > 2 ? Math.ceil(max / step - 0.05) + 1 : 1;
    const current = Math.min(total, Math.round(el.scrollLeft / step) + 1);
    setPage({ current, total });
  }, []);

  useEffect(() => {
    updatePage();
    window.addEventListener("resize", updatePage);
    return () => window.removeEventListener("resize", updatePage);
  }, [updatePage]);

  const scrollCats = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * getStep(), behavior: "smooth" });
  };

  /* Animacion de entrada al hacer scroll */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = root.querySelectorAll(".reveal");

    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return undefined;
    }

    root.classList.add("is-ready");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="page-wrapper">
      <PublicHeader />

      <main className="home" ref={rootRef}>
        <h1 className="sr-only">
          GRUPO RPC, distribuidores de productos de limpieza
        </h1>

        {/* ========== 1. Hero carrusel (azul) ========== */}
        <section
          id="inicio"
          className="hero-section panel--blue"
          aria-roledescription="carrusel"
          aria-label="Destacados"
        >
          <div
            className="hero"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <div className="hero-slides">
              {SLIDES.map((s, i) => {
                const active = i === index;
                const tab = active ? 0 : -1;
                return (
                  <article
                    key={s.tag}
                    className={`hero-slide${active ? " is-active" : ""}`}
                    aria-hidden={!active}
                    aria-roledescription="diapositiva"
                    aria-label={`${i + 1} de ${SLIDES.length}`}
                  >
                    <div className="hero-copy">
                      <span className="tag">{s.tag}</span>
                      <h2 className="hero-title">{s.title}</h2>
                      <ul className="hero-points">
                        {s.points.map((p) => (
                          <li key={p.text}>
                            <span className="point-icon">
                              <Icon name={p.icon} size={18} />
                            </span>
                            <span>{p.text}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="hero-actions">
                        <Link to={s.primary.to} className="btn btn--gold" tabIndex={tab}>
                          <span className="btn-label">{s.primary.label}</span>
                          <BtnArrow />
                        </Link>
                        <a href={s.secondary.href} className="btn btn--outline" tabIndex={tab}>
                          <span className="btn-label">{s.secondary.label}</span>
                          <BtnArrow />
                        </a>
                      </div>
                    </div>

                    <div className="hero-media">
                      <div className="media-frame">
                        <img src={s.image} alt={s.alt} loading={i === 0 ? "eager" : "lazy"} />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <Pager
            current={index + 1}
            total={SLIDES.length}
            onPrev={() => goTo(index - 1)}
            onNext={() => goTo(index + 1)}
            label="Navegación del carrusel"
          />
        </section>

        {/* ========== Franja dorada ========== */}
        <section className="strip" aria-label="Ventajas">
          <ul className="container strip-list">
            {STRIP.map((s) => (
              <li className="strip-item" key={s.text}>
                <Icon name={s.icon} size={20} />
                <span>{s.text}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ========== 2. Nosotros (blanco) ========== */}
        <section className="panel panel--white about" id="nosotros">
          <FilmStrip side="left" />
          <FilmStrip side="right" />

          <div className="container">
            <div className="section-head reveal">
              <h2>¿Quiénes Somos?</h2>
              <p>
                GRUPO RPC distribuye productos de limpieza profesionales para hogares,
                oficinas, industrias y comercios. Combinamos catálogo amplio, logística
                propia y procesos formalizados para que compres con tranquilidad.
              </p>
            </div>

            <div className="stats">
              {STATS.map((s, i) => (
                <div className="stat reveal" style={{ "--d": `${i * 90}ms` }} key={s.label}>
                  <strong className="stat-value">
                    <CountUp end={s.end} suffix={s.suffix} />
                  </strong>
                  <span className="stat-label">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========== 3. Garantías (azul) ========== */}
        <section className="panel panel--blue guarantees" id="garantias">
          <div className="container">
            <div className="section-head reveal">
              <h2>Nuestras garantías</h2>
              <p>Compromisos claros en cada entrega, desde el pedido hasta el postventa.</p>
            </div>

            <div className="guarantees-grid">
              {GUARANTEES.map((g, i) => (
                <article
                  className="guarantee reveal"
                  style={{ "--d": `${i * 80}ms` }}
                  key={g.title}
                >
                  <span className="guarantee-icon">
                    <Icon name={g.icon} size={26} />
                  </span>
                  <h3>{g.title}</h3>
                  <p>{g.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ========== 4. Servicios (blanco) ========== */}
        <section className="panel panel--white services" id="servicios">
          <div className="container">
            <div className="section-head reveal">
              <h2>Servicios pensados para cada tipo de cliente</h2>
            </div>

            <div className="services-grid">
              {SERVICES.map((s, i) => (
                <article
                  className="service-card reveal"
                  style={{ "--d": `${i * 100}ms` }}
                  key={s.title}
                >
                  <div className="service-media">
                    <img src={s.image} alt={s.alt} loading="lazy" />
                  </div>
                  <div className="service-body">
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ========== 5. Categorías (azul) ========== */}
        <section className="panel panel--blue categories" id="categorias">
          <div className="container">
            <div className="section-head reveal">
              <h2>Categorías de productos</h2>
              <p>Explora las líneas más solicitadas por nuestros clientes.</p>
            </div>
          </div>

          <div className="cat-viewport reveal">
            <div className="cat-track" ref={trackRef} onScroll={updatePage} tabIndex={0}>
              {CATEGORIES.map((c) => (
                <Link to="/login" className="cat-card" key={c.name}>
                  <span className="cat-img">
                    <img src={c.img} alt={c.name} loading="lazy" />
                  </span>
                  <span className="cat-name">{c.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <Pager
            current={page.current}
            total={page.total}
            onPrev={() => scrollCats(-1)}
            onNext={() => scrollCats(1)}
            prevDisabled={page.current <= 1}
            nextDisabled={page.current >= page.total}
            label="Navegación de categorías"
          />

          <div className="cat-cta">
            <Link to="/login" className="btn btn--gold">
              <span className="btn-label">Ir al catálogo completo</span>
              <BtnArrow />
            </Link>
          </div>
        </section>

        {/* ========== 6. Por qué elegirnos (blanco) ========== */}
        <section className="panel panel--white why-us" id="por-que">
          <div className="container why-layout">
            <div className="why-intro reveal">
              <h2>Por qué elegir GRUPO RPC</h2>
              <p>
                Un socio de abastecimiento confiable, con precios claros, productos
                originales y un equipo que responde.
              </p>
              <Link to="/login" className="btn btn--gold">
                <span className="btn-label">Comenzar a comprar</span>
                <BtnArrow />
              </Link>
            </div>

            <ul className="reasons">
              {REASONS.map((r, i) => (
                <li className="reason reveal" style={{ "--d": `${i * 70}ms` }} key={r.title}>
                  <span className="reason-check">
                    <Icon name="check" size={16} />
                  </span>
                  <div>
                    <h3>{r.title}</h3>
                    <p>{r.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ========== 7. Testimonios (azul) ========== */}
        <section className="panel panel--blue testimonials" id="testimonios">
          <div className="container">
            <div className="section-head reveal">
              <h2>Lo que dicen nuestros clientes</h2>
            </div>

            <div className="testimonials-grid">
              {TESTIMONIALS.map((t, i) => (
                <figure
                  className="testimonial reveal"
                  style={{ "--d": `${i * 90}ms` }}
                  key={t.name}
                >
                  <span className="quote-mark">
                    <Icon name="quote" size={22} />
                  </span>
                  <blockquote>{t.quote}</blockquote>
                  <figcaption>
                    <span className="avatar" aria-hidden="true">
                      {t.name
                        .split(" ")
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <span>
                      <strong>{t.name}</strong>
                      <small>{t.role}</small>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ========== 8. Llamado a la acción (amarillo muy claro) ========== */}
        <section className="panel panel--cream cta">
          <div className="container cta-inner reveal">
            <h2>Empieza a comprar hoy</h2>
            <p>Ingresa para ver precios, disponibilidad y realizar tu pedido en minutos.</p>
            <Link to="/login" className="btn btn--gold">
              <span className="btn-label">Acceder a los productos</span>
              <BtnArrow />
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}