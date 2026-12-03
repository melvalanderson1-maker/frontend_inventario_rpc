import { io } from "socket.io-client";

let tokenConectado = null;

export const socket = io(import.meta.env.VITE_API_URL, {
  withCredentials: true,
  transports: ["websocket", "polling"],
  // se evalúa en cada (re)conexión
  auth: (cb) => {
    tokenConectado = localStorage.getItem("token");
    cb({ token: tokenConectado });
  },
});

// Si el token cambió desde el último handshake (login / cambio de usuario),
// reconecta para que el servidor identifique al usuario actual.
export function asegurarSocket() {
  const actual = localStorage.getItem("token");
  if (actual !== tokenConectado) socket.disconnect().connect();
}