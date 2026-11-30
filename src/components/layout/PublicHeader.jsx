import React, { useEffect, useState } from "react";
import "./PublicHeader.css";
import { Link, useLocation, useNavigate } from "react-router-dom";

/* Escobita blanca (SVG) para la barra superior */
function Broom({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Palo */}
      <path d="M16 1.5v17" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      {/* Cabezal de cerdas */}
      <path d="M10 18.5h12l4.5 19.5h-21z" fill="currentColor" />
      {/* Líneas de las cerdas */}
      <path
        d="M12.5 25l-1.2 11M16 25v11M19.5 25l1.2 11"
        stroke="#15488c"
        strokeOpacity="0.45"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* Recogedor blanco (SVG) */
function Dustpan({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 44 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Pala */}
      <path d="M3 28h31V15L3 24z" fill="currentColor" />
      {/* Mango */}
      <path d="M34 16L41 3" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      {/* Línea de brillo */}
      <path
        d="M8 26.5l22-7.5"
        stroke="#15488c"
        strokeOpacity="0.45"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* Tacho de basura blanco (SVG) con tapa que se abre */
function Bin({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Tapa (se anima) */}
      <g className="bin-lid">
        <path
          d="M13 8V5.5h6V8"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M4.5 9h23" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </g>
      {/* Cuerpo */}
      <path
        d="M8 13h16l-1.6 23.4a2 2 0 0 1-2 1.8h-8.8a2 2 0 0 1-2-1.8z"
        fill="currentColor"
      />
      {/* Rayas del cuerpo */}
      <path
        d="M13 18v15M19 18v15"
        stroke="#15488c"
        strokeOpacity="0.45"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function PublicHeader({ showTopbar = true }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  // Hace scroll al destino según la clave del menú
  const scrollToTarget = (key) => {
    if (key === "inicio") {
      const top = document.querySelector(".page-wrapper");
      if (top) top.scrollIntoView({ behavior: "smooth", block: "start" });
      else window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (key === "contacto") {
      const footer = document.querySelector("footer");
      if (footer) {
        footer.scrollIntoView({ behavior: "smooth", block: "end" });
      } else {
        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: "smooth",
        });
      }
      return;
    }

    const ids = { productos: "categorias", nosotros: "por-que" };
    const el = document.getElementById(ids[key]);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // URL de cada opción del menú
  const SECTION_PATHS = {
    inicio: "/inicio",
    productos: "/productos",
    nosotros: "/nosotros",
    contacto: "/contacto",
  };

  // Qué sección corresponde a cada URL ("/" también lleva arriba)
  const PATH_TO_KEY = {
    "/": "inicio",
    "/inicio": "inicio",
    "/productos": "productos",
    "/nosotros": "nosotros",
    "/contacto": "contacto",
  };

  // Click en Inicio / Productos / Nosotros / Contacto:
  // cambia la URL (por ejemplo a /contacto) y el efecto de abajo hace el scroll
  const goToSection = (e, key) => {
    e.preventDefault();
    closeMenu();

    const path = SECTION_PATHS[key];

    if (location.pathname === path) {
      // Ya estamos en esa URL: solo desplazar
      setTimeout(() => scrollToTarget(key), 80);
    } else {
      navigate(path);
    }
  };

  // Cada vez que cambia la URL (o se entra directo a /contacto, /nosotros...),
  // se desplaza a la sección correspondiente
  useEffect(() => {
    const key = PATH_TO_KEY[location.pathname];
    if (!key) return undefined;

    const t = setTimeout(() => scrollToTarget(key), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 45);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Menú móvil: bloquear el scroll de la página, cerrar con Escape
  // y cerrar si la pantalla pasa a tamaño de escritorio
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 760) setMenuOpen(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  return (
    <>
      {/* Barra superior */}
      {showTopbar && (
        <div className="header-promo">
          <div className="promo-tools promo-tools--left" aria-hidden="true">
            <Broom className="tool broom" />
            <Dustpan className="tool dustpan" />
            <Bin className="tool bin" />
          </div>

          <div className="header-promo-content">
            <span className="promo-icon">
              <i className="fas fa-sparkles"></i>
            </span>

            <span className="promo-text">
              Productos de limpieza para tu hogar y negocio
            </span>

            <span className="promo-highlight">
              Calidad, higiene y confianza
            </span>
          </div>
        </div>
      )}

      {/* Header principal */}
      <header
        className={`public-header${scrolled ? " public-header-scrolled" : ""}${
          menuOpen ? " is-menu-open" : ""
        }`}
      >
        <div className="header-inner">
          {/* LOGO (izquierda) */}
          <Link to="/" className="brand" onClick={closeMenu}>
            <img
              src="/images/logo.png"
              alt="Logo GRUPO RPC"
              className="logo"
            />
          </Link>

          {/* Fondo oscuro detrás del menú móvil (clic para cerrar) */}
          <div
            className={`nav-overlay${menuOpen ? " is-open" : ""}`}
            onClick={closeMenu}
            aria-hidden="true"
          />

          {/* NAVEGACIÓN */}
          <nav
            id="menu-principal"
            className={`nav${menuOpen ? " nav-open" : ""}`}
            aria-label="Menú principal"
          >
            <a href="/inicio" onClick={(e) => goToSection(e, "inicio")}>
              Inicio
            </a>

            <a href="/productos" onClick={(e) => goToSection(e, "productos")}>
              Productos
            </a>

            <a href="/nosotros" onClick={(e) => goToSection(e, "nosotros")}>
              Nosotros
            </a>

            <a href="/contacto" onClick={(e) => goToSection(e, "contacto")}>
              Contacto
            </a>

            <Link to="/login" className="nav-login" onClick={closeMenu}>
              <i className="fas fa-user"></i>
              <span>Inicia sesión</span>
            </Link>
          </nav>

          {/* BOTÓN DE MENÚ MÓVIL (derecha) */}
          <button
            type="button"
            className={`menu-toggle${menuOpen ? " active" : ""}`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            aria-controls="menu-principal"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </header>
    </>
  );
}