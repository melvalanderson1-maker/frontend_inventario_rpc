import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import api from "../../../api/api";
import "./DeleteProducto.css";

/* ===== ICONOS ===== */
const Icono = ({ size = 18, children }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const IconAlert = (p) => (
  <Icono {...p}>
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
  </Icono>
);

const IconBan = (p) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M5.6 5.6l12.8 12.8" />
  </Icono>
);

const IconArchive = (p) => (
  <Icono {...p}>
    <rect x="3" y="4" width="18" height="4" rx="1" />
    <path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8" />
    <path d="M10 12h4" />
  </Icono>
);

const IconTrash = (p) => (
  <Icono {...p}>
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
  </Icono>
);

const IconClock = (p) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icono>
);

const IconMail = (p) => (
  <Icono {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </Icono>
);

const OPCIONES = [
  { value: "inactivar", label: "Inactivar producto", Icon: IconBan },
  { value: "logico", label: "Eliminar (lógico)", Icon: IconArchive },
  { value: "fisico", label: "Eliminar definitivamente", Icon: IconTrash }
];

export default function DeleteProducto({
  producto,
  abierto,
  onCerrar,
  onEliminado
}) {
  const [tipo, setTipo] = useState("inactivar"); // inactivar | logico | fisico
  const [otp, setOtp] = useState("");
  const [paso, setPaso] = useState(1); // 1 = elegir acción | 2 = confirmar OTP
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [expiraEn, setExpiraEn] = useState(null);
  const [reenviarEn, setReenviarEn] = useState(null);
  const [segundosOTP, setSegundosOTP] = useState(0);
  const [segundosReenvio, setSegundosReenvio] = useState(0);
  const [exitoMsg, setExitoMsg] = useState(""); // Mensaje de éxito para toast


    // Reiniciar estados cuando se abre un nuevo producto
    useEffect(() => {
    if (!producto) return;

    setTipo("inactivar");
    setOtp("");
    setPaso(1);
    setCargando(false);
    setError("");
    setExpiraEn(null);
    setReenviarEn(null);
    setSegundosOTP(0);
    setSegundosReenvio(0);
    setExitoMsg("");
    }, [producto?.id]);

    // Reiniciar estados al cerrar el modal
    useEffect(() => {
    if (!abierto) {
        setTipo("inactivar");
        setOtp("");
        setPaso(1);
        setCargando(false);
        setError("");
        setExpiraEn(null);
        setReenviarEn(null);
        setSegundosOTP(0);
        setSegundosReenvio(0);
        setExitoMsg("");
    }
    }, [abierto]);

  // pedir OTP
  const solicitarOTP = async () => {
    setError("");
    setCargando(true);

    try {
      const res = await api.post(
        `/api/compras/productos/${producto.id}/solicitar-eliminacion`
      );

      setOtp(""); 
      setExpiraEn(new Date(res.data.expiraEn));
      setReenviarEn(new Date(res.data.reenviarDisponibleEn));
      setPaso(2);
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
        err.response?.data?.error ||
        "No se pudo enviar el código de confirmación"
      );
    } finally {
      setCargando(false);
    }
  };

  // confirmar acción
  const confirmarAccion = async () => {
    if (segundosOTP <= 0) {
      setError("El código expiró. Solicita uno nuevo.");
      return;
    }

    if (!otp.trim()) {
      setError("Debes ingresar el código recibido");
      return;
    }

    setError("");
    setCargando(true);

    try {
      await api.post(
        `/api/compras/productos/${producto.id}/confirmar-eliminacion`,
        {
          token: otp,
          tipo
        }
      );

      // Acción exitosa, mostrar mensaje toast
      const mensaje = tipo === "inactivar"
        ? "Producto inactivado correctamente"
        : tipo === "logico"
        ? "Producto eliminado lógicamente"
        : "Producto eliminado definitivamente";

      setExitoMsg(mensaje);

      // Limpiar después de 3 segundos
      setTimeout(() => setExitoMsg(""), 3000);

      onEliminado();
      onCerrar();
    } catch (err) {
    console.log("ERROR COMPLETO:", err.response?.data);

    setError(
      err.response?.data?.detalle ||
      err.response?.data?.error ||
      "No se pudo completar la acción"
    );
  } finally {
      setCargando(false);
    }
  };

  // Contador OTP
  useEffect(() => {
    if (!expiraEn) return;

    const timer = setInterval(() => {
      const diff = Math.floor((expiraEn - new Date()) / 1000);

      if (diff <= 0) {
        clearInterval(timer);
        setSegundosOTP(0);
        setError("El código expiró. Solicita uno nuevo.");
      } else {
        setSegundosOTP(diff);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiraEn]);

  // Contador reenvío
  useEffect(() => {
    if (!reenviarEn) return;

    const timer = setInterval(() => {
      const diff = Math.floor((reenviarEn - new Date()) / 1000);

      if (diff <= 0) {
        clearInterval(timer);
        setSegundosReenvio(0);
      } else {
        setSegundosReenvio(diff);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [reenviarEn]);

  // ======= RENDER =======
  if (!abierto || !producto) return null;

  return createPortal(
    <div className="modal-overlay del-overlay">
      <div className="modal modal-eliminar">
        <div className="del-title-row">
          <span className="del-icon">
            <IconAlert />
          </span>
          <h3 className="del-title">Gestión de producto</h3>
        </div>

        <p className="del-producto">{producto.descripcion}</p>

        {paso === 1 && (
          <>
            <p>Selecciona la acción a realizar:</p>

            <div className="del-opciones" role="radiogroup">
              {OPCIONES.map(({ value, label, Icon }) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={tipo === value}
                  className={`del-opcion ${tipo === value ? "activa" : ""} ${value === "fisico" ? "peligro" : ""}`}
                  onClick={() => setTipo(value)}
                >
                  <span className="del-opcion-icon">
                    <Icon size={16} />
                  </span>
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {tipo === "fisico" && (
              <p className="del-aviso">
                <IconAlert size={16} />
                Esta acción elimina imágenes, atributos y registros asociados.
              </p>
            )}

            {error && <div className="error">{error}</div>}

            <div className="modal-acciones">
              <button
                className="btn-eliminar"
                disabled={cargando}
                onClick={solicitarOTP}
              >
                {cargando ? "Enviando código..." : "Continuar"}
              </button>

              <button className="btn-cancelar" onClick={onCerrar}>
                Cancelar
              </button>
            </div>
          </>
        )}

        {paso === 2 && (
          <>
          <p className="del-info">
            <IconMail size={16} />
            <span>Se envió un <strong>código de confirmación</strong> a tu correo.</span>
          </p>
          <p className="del-info">
            <IconClock size={16} />
            <span>
              Código válido por:{" "}
              <strong>
                {Math.floor(segundosOTP / 60)}:
                {String(segundosOTP % 60).padStart(2, "0")}
              </strong>{" "}min
            </span>
          </p>

            <input
              placeholder="Código de confirmación"
              value={otp}
              onChange={e => setOtp(e.target.value)}
            />

            <button
              className="btn-reenviar"
              disabled={segundosReenvio > 0 || cargando}
              onClick={solicitarOTP}
            >
              {segundosReenvio > 0
                ? `Reenviar en ${segundosReenvio}s`
                : "Reenviar código"}
            </button>

            {error && <div className="error">{error}</div>}

            <div className="modal-acciones">
              <button
                className="btn-eliminar"
                disabled={cargando || segundosOTP <= 0}
                onClick={confirmarAccion}
              >
                {cargando ? (
                  <span className="spinner"></span> // Puedes poner un spinner CSS
                ) : (
                  "Confirmar acción"
                )}
              </button>

              <button
                className="btn-cancelar"
                onClick={() => setPaso(1)}
              >
                Volver
              </button>
            </div>
          </>
        )}

        {/* Toast de éxito */}
        {exitoMsg && (
          <div className="toast-exito">
            {exitoMsg}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}