// src/components/common/ScrollToTop.jsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/* Rutas legales: al entrar, la página sube al inicio con animación */
const LEGAL_PATHS = ["/cookies", "/terminos", "/privacidad"];

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!LEGAL_PATHS.includes(pathname)) return undefined;

    const scroller = document.scrollingElement || document.documentElement;
    const root = document.documentElement;
    const prevBehavior = root.style.scrollBehavior;
    const startY = scroller.scrollTop;

    if (startY <= 0) return undefined;

    /* Desactiva el scroll-behavior CSS para que no pelee con la animación */
    root.style.scrollBehavior = "auto";

    const duration = Math.min(1200, Math.max(600, startY * 0.25));
    const t0 = performance.now();
    let raf = 0;

    const finish = () => {
      cancelAnimationFrame(raf);
      root.style.scrollBehavior = prevBehavior;
      window.removeEventListener("wheel", finish);
      window.removeEventListener("touchstart", finish);
      window.removeEventListener("keydown", finish);
    };

    const step = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      scroller.scrollTop = startY * (1 - easeInOutCubic(p));
      if (p < 1) raf = requestAnimationFrame(step);
      else finish();
    };

    window.addEventListener("wheel", finish, { passive: true });
    window.addEventListener("touchstart", finish, { passive: true });
    window.addEventListener("keydown", finish);

    raf = requestAnimationFrame(step);

    return finish;
  }, [pathname]);

  return null;
}