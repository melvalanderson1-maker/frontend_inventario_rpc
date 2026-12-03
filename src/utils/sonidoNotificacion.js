// Sonido de notificación generado con Web Audio (sin archivos de audio).
let ctx = null;

const getCtx = () => {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
};

// Los navegadores bloquean el audio hasta que el usuario interactúa con la página.
// Al primer clic o tecla se "desbloquea" y desde ahí ya puede sonar.
const desbloquear = () => {
  const c = getCtx();
  if (c && c.state === "suspended") c.resume().catch(() => {});
};
["pointerdown", "keydown", "touchstart"].forEach((ev) =>
  window.addEventListener(ev, desbloquear, { once: true, passive: true })
);

// Una nota: seno suave + armónico leve, con ataque rápido y caída natural
function nota(c, freq, inicio, dur, vol) {
  const t0 = c.currentTime + inicio;

  [
    { tipo: "sine", mult: 1, gain: vol },
    { tipo: "triangle", mult: 2, gain: vol * 0.18 },
  ].forEach(({ tipo, mult, gain }) => {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = tipo;
    osc.frequency.value = freq * mult;

    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  });
}

export function sonarNotificacion() {
  try {
    if (localStorage.getItem("notif_sonido") === "off") return;
    const c = getCtx();
    if (!c) return;
    if (c.state === "suspended") {
      c.resume().catch(() => {});
      if (c.state === "suspended") return; 
    }
    nota(c, 880.0, 0, 0.32, 0.3);    // La5
    nota(c, 1318.5, 0.11, 0.5, 0.3); // Mi6
  } catch (_) {}
}

export const sonidoActivo = () => localStorage.getItem("notif_sonido") !== "off";

export const setSonidoActivo = (activo) => {
  try {
    if (activo) localStorage.removeItem("notif_sonido");
    else localStorage.setItem("notif_sonido", "off");
  } catch (_) {}
};