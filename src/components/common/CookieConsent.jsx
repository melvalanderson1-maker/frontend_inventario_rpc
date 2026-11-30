// src/components/common/CookieConsent.jsx
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./CookieConsent.css";

export const CONSENT_KEY = "eco_cookie_consent";
export const CONSENT_VERSION = 1;
export const OPEN_SETTINGS_EVENT = "eco:open-cookie-settings";

/* Lee el consentimiento guardado (null si no existe o es de otra versión) */
export function getCookieConsent() {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && data.version === CONSENT_VERSION ? data : null;
  } catch {
    return null;
  }
}

const CATEGORIES = [
  {
    key: "necessary",
    title: "Cookies necesarias",
    text: "Permiten que la web funcione: mantener tu sesión, proteger el acceso a tu cuenta y recordar tus decisiones sobre cookies. No se pueden desactivar.",
    locked: true,
  },
  {
    key: "personalization",
    title: "Cookies de personalización",
    text: "Recuerdan tus preferencias de uso para que la experiencia en el sitio se adapte mejor a ti.",
  },
  {
    key: "analytics",
    title: "Cookies de analítica",
    text: "Nos ayudan a entender cómo se usa el sitio (páginas visitadas, tiempos de navegación) para mejorar el catálogo y la experiencia.",
  },
  {
    key: "marketing",
    title: "Cookies de marketing",
    text: "Permiten mostrarte ofertas y comunicaciones de GRUPO RPC más relevantes según tus intereses.",
  },
];

export default function CookieConsent() {
  const [consent, setConsent] = useState(() => getCookieConsent());
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState({
    personalization: false,
    analytics: false,
    marketing: false,
  });

  const dialogRef = useRef(null);
  const lastFocus = useRef(null);
  const skipFocusRestore = useRef(false);

  const save = useCallback((p) => {
    const data = {
      necessary: true,
      personalization: !!p.personalization,
      analytics: !!p.analytics,
      marketing: !!p.marketing,
      date: new Date().toISOString(),
      version: CONSENT_VERSION,
    };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(data));
    } catch {
      /* almacenamiento bloqueado: el aviso se mostrará de nuevo */
    }
    setConsent(data);
    setOpen(false);
    window.dispatchEvent(new CustomEvent("eco:cookie-consent-changed", { detail: data }));
  }, []);

  const openSettings = useCallback(() => {
    lastFocus.current = document.activeElement;
    const c = getCookieConsent();
    setPrefs({
      personalization: !!(c && c.personalization),
      analytics: !!(c && c.analytics),
      marketing: !!(c && c.marketing),
    });
    setOpen(true);
  }, []);

  /* Permite abrir la ventana desde el footer ("Configurar cookies") */
  useEffect(() => {
    window.addEventListener(OPEN_SETTINGS_EVENT, openSettings);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, openSettings);
  }, [openSettings]);

  /* Ventana abierta: bloquear scroll, foco, cerrar con Escape */
  useEffect(() => {
    if (!open) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (dialogRef.current) dialogRef.current.focus();

    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);

      /* Si se cerró por el enlace a la Política de Cookies, no se devuelve el
         foco al botón del footer (eso hacía saltar la página hasta allá) */
      if (!skipFocusRestore.current && lastFocus.current && lastFocus.current.focus) {
        lastFocus.current.focus({ preventScroll: true });
      }
      skipFocusRestore.current = false;
    };
  }, [open]);

  const toggle = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));
  const acceptAll = () => save({ personalization: true, analytics: true, marketing: true });
  const rejectOptional = () => save({ personalization: false, analytics: false, marketing: false });

  return (
    <>
      {/* ========== Aviso inicial (solo si no hay decisión guardada) ========== */}
      {!consent && (
        <section className="cookie-banner" role="region" aria-label="Aviso de cookies">
          <div className="cookie-banner-copy">
            <h2 className="cookie-banner-title">Política de Cookies</h2>
            <p>
              Esta web usa cookies necesarias para su funcionamiento. Consulta nuestra{" "}
              <Link to="/cookies">Política de Cookies</Link> para más información. También
              puedes aceptar opcionalmente cookies de personalización, marketing y analítica;
              su gestión se realiza en “Configuración”. Si las aceptas, tu información se
              tratará según nuestra <Link to="/privacidad">Política de Privacidad</Link>.
            </p>
          </div>

          <div className="cookie-banner-actions">
            <button type="button" className="cookie-btn cookie-btn--ghost" onClick={openSettings}>
              Configuración
            </button>
            <button type="button" className="cookie-btn cookie-btn--gold" onClick={acceptAll}>
              Aceptar todo
            </button>
          </div>
        </section>
      )}

      {/* ========== Ventana emergente de configuración ========== */}
      {open && (
        <div
          className="cookie-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            className="cookie-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-modal-title"
            tabIndex={-1}
            ref={dialogRef}
          >
            <header className="cookie-modal-head">
              <h2 id="cookie-modal-title">Configuración de cookies</h2>
              <button
                type="button"
                className="cookie-close"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>

            <div className="cookie-modal-body">
              <p className="cookie-modal-intro">
                Elige qué categorías de cookies quieres permitir. Puedes cambiar tu decisión
                cuando quieras desde el enlace “Configurar cookies” al final de la página.
                Más detalles en nuestra{" "}
                
                <Link
                  to="/cookies"
                  onClick={() => {
                    skipFocusRestore.current = true;
                    setOpen(false);
                    /* Si ya estás en /cookies, sube al inicio de la página */
                    if (window.location.pathname === "/cookies") {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                >
                  Política de Cookies
                </Link>.
              </p>

              <ul className="cookie-cats">
                {CATEGORIES.map((c) => {
                  const checked = c.locked ? true : prefs[c.key];
                  return (
                    <li className="cookie-cat" key={c.key}>
                      <div className="cookie-cat-text">
                        <h3>
                          {c.title}
                          {c.locked && <span className="cookie-badge">Siempre activas</span>}
                        </h3>
                        <p>{c.text}</p>
                      </div>

                      <label className="cookie-switch">
                        <input
                          type="checkbox"
                          role="switch"
                          checked={checked}
                          disabled={c.locked}
                          onChange={() => !c.locked && toggle(c.key)}
                          aria-label={c.title}
                        />
                        <span className="cookie-switch-ui" aria-hidden="true" />
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            <footer className="cookie-modal-foot">
              <button type="button" className="cookie-btn cookie-btn--ghost" onClick={rejectOptional}>
                Rechazar opcionales
              </button>
              <button type="button" className="cookie-btn cookie-btn--ghost" onClick={() => save(prefs)}>
                Guardar selección
              </button>
              <button type="button" className="cookie-btn cookie-btn--gold" onClick={acceptAll}>
                Aceptar todo
              </button>
            </footer>
          </div>
        </div>
      )}
    </>
  );
}