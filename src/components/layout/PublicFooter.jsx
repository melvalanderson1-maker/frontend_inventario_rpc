import React from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import "./PublicFooter.css";

/* =========================
   CONTACTOS DEL EQUIPO
   - photo: ruta de la foto dentro de public/images
     (public/images/foto1.jpg  ->  "/images/foto1.jpg")
   - phone: número con código de país, sin "+" ni espacios
   - email: opcional (si no se define, no se muestra)
========================= */
const CONTACTS = [
  {
    name: "Victor Alvarez",
    photo: "/images/foto1.jpg",
    /* email: "correo1@grupoecolimp.com", */
    phone: "940207752",
  },
  {
    name: "Elias Flores",
    photo: "/images/foto2.jpg",
    /* email: "correo2@grupoecolimp.com", */
    phone: "908918617",
  },
  {
    name: "Johana Vilcañaupa",
    photo: "/images/foto3.jpg",
 /* email: "correo2@grupoecolimp.com", */
    phone: "941567335",
  },
  {
    name: "Eliane Contreras",
    photo: "/images/foto4.jpg",
    /* email: "correo4@grupoecolimp.com", */
    phone: "936090809",
  },
  {
    name: "Anthony Jeef",
    photo: "/images/foto5.jpg",
    /* email: "correo5@grupoecolimp.com", */
    phone: "984319700",
  },
];

export default function PublicFooter() {
  const currentYear = new Date().getFullYear();
  const { pathname } = useLocation();

  /* Clase de la rayita dorada para la página en la que estás */
  const legalClass = ({ isActive }) => (isActive ? "is-active" : "");

  /* Si ya estás en esa página, el click te lleva arriba */
  const goTopIfSame = (path) => () => {
    if (pathname === path) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="public-footer" id="contacto">
      {/* Línea decorativa superior (amarillo del logo) */}
      <div className="footer-top-line"></div>

      <div className="footer-container">
        {/* =========================
            COLUMNA 1 - MARCA
        ========================= */}
        <div className="footer-brand">

          <h3>GRUPO RPC</h3>

          <p>Productos de limpieza para el hogar, oficinas y negocios.</p>

          <div className="footer-contact-item">
            <i className="fab fa-whatsapp" aria-hidden="true"></i>
            <a
              href="https://wa.me/51940207752?text=Hola%2C%20quisiera%20m%C3%A1s%20informaci%C3%B3n."
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escribir por WhatsApp al 940207752"
            >
              940207752
            </a>
          </div>

          <div className="footer-contact-item">
            <i className="fas fa-envelope" aria-hidden="true"></i>
            <a href="mailto:ventas@grupoecolimp.com?subject=Consulta%20desde%20la%20web">
              ventas@grupoecolimp.com
            </a>
          </div>

          <div className="footer-contact-item footer-contact-item--address">
            <i className="fas fa-location-dot" aria-hidden="true"></i>
            <a
              href="https://maps.app.goo.gl/UPYuK7ZNEo35dW9w7"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Ver en Google Maps: Huancayo Jr. Wiracocha Nro. 367"
            >
              Huancayo Jr. Wiracocha Nro. 367 
            </a>
          </div>

        </div>

        {/* =========================
            COLUMNA 2 - INFORMACIÓN
        ========================= */}
        <nav className="footer-column" aria-label="Información">
          <h4>Información</h4>
            <Link to="/inicio">Inicio</Link>
            <Link to="/productos">Productos</Link>
            <Link to="/nosotros">Nosotros</Link>
            <Link to="/contacto">Contacto</Link>          
        </nav>

        {/* =========================
            COLUMNA 3 - ATENCIÓN
        ========================= */}
        <div className="footer-column">
          <h4>Atención</h4>

          <div className="footer-schedule">
            <span>Lunes - Viernes</span>
            <strong>8:00 - 18:30</strong>
          </div>

          <div className="footer-schedule">
            <span>Sábados</span>
            <strong>9:00 - 12:00</strong>
          </div>

        </div>

        {/* =========================
            COLUMNA 4 - REDES
        ========================= */}
        <div className="footer-column footer-social-column">
          <h4>Síguenos</h4>

          <p>Encuentra novedades, promociones y productos en nuestras redes.</p>

          <div className="social-icons">
            <a
              href="https://www.facebook.com/share/1JxczpM6SP/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <i className="fab fa-facebook-f" aria-hidden="true"></i>
            </a>

            <a
              href="https://wa.me/51908808403"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
            >
              <i className="fab fa-whatsapp" aria-hidden="true"></i>
            </a>

            <a
              href="https://www.instagram.com/grupo_ecolimp_of?psln=MTdydXVuaXR0ajMzcw=="
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <i className="fab fa-instagram" aria-hidden="true"></i>
            </a>

            <a
              href="https://www.tiktok.com/@grupo_ecolimp?lang=es&is_from_webapp=1&sender_device=mobile&sender_web_id=7706696457399813640"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
            >
              <i className="fab fa-tiktok" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </div>

      {/* =========================
          CONTACTOS DEL EQUIPO
      ========================= */}
      <section className="footer-team" aria-label="Contactos del equipo">
        <h4 className="footer-team-title">Contacta con nuestro equipo</h4>

        <ul className="footer-team-list">
          {CONTACTS.map((c) => (
            <li className="team-card" key={c.name}>
              <img
                className="team-photo"
                src={c.photo}
                alt={c.name}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/images/logo.png";
                }}
              />

              <strong className="team-name">{c.name}</strong>

              {c.email && (
                <a className="team-mail" href={`mailto:${c.email}`}>
                  {c.email}
                </a>
              )}

              <a
                className="team-wa"
                href={`https://wa.me/51${c.phone}?text=Hola%20${encodeURIComponent(
                  c.name
                )}%2C%20quisiera%20más%20información.`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Escribir por WhatsApp a ${c.name}`}
              >
                <i className="fab fa-whatsapp" aria-hidden="true"></i>
                <span>WhatsApp</span>
              </a>
            </li>
          ))}
        </ul>
      </section>


      {/* PARTE INFERIOR */}
      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <span className="footer-copyright">
            © {currentYear} GRUPO RPC. Todos los derechos reservados.
          </span>

          <nav className="footer-bottom-links" aria-label="Enlaces legales">
            <NavLink to="/terminos" className={legalClass} onClick={goTopIfSame("/terminos")}>
              Términos y condiciones
            </NavLink>
            <NavLink to="/privacidad" className={legalClass} onClick={goTopIfSame("/privacidad")}>
              Política de privacidad
            </NavLink>
            <NavLink to="/cookies" className={legalClass} onClick={goTopIfSame("/cookies")}>
              Política de cookies
            </NavLink>
            <button
              type="button"
              className="footer-cookie-btn"
              onClick={() => window.dispatchEvent(new Event("eco:open-cookie-settings"))}
            >
              Configurar cookies
            </button>
          </nav>
        </div>
      </div>

    </footer>
  );
}