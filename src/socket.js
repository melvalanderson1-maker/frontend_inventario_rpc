import { io } from "socket.io-client";

// mismo host que usa api.js (sin /api al final)
export const socket = io(import.meta.env.VITE_API_URL, {
  withCredentials: true,
  transports: ["websocket", "polling"],
});