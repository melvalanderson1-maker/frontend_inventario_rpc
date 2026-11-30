import React, { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import PublicHeader from "../components/layout/PublicHeader";
import "./Login.css";

/* Iconos en línea (sin dependencias externas) */
const IconMail = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7.5 8 6 8-6" />
  </svg>
);

const IconUser = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20c.8-4 4-6 7.5-6s6.7 2 7.5 6" />
  </svg>
);

const IconLock = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </svg>
);

const IconEye = ({ off }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);

const IconBox = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
    <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
  </svg>
);

const IconChart = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </svg>
);

const IconShield = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </svg>
);

export default function Login() {

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    correo: "",
    password: ""
  });

  const [status, setStatus] = useState("idle");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {

    e.preventDefault();
    if (status === "loading" || status === "success") return;

    setStatus("loading");

    try {

      const user = await login({
        email: form.correo,
        password: form.password
      });

      setStatus("success");

      setTimeout(() => {

        switch (user.rol) {

          case "ADMIN_MAX":
            navigate("/app", { replace: true });
            break;

          case "ADMIN_COMPRAS":
            navigate("/compras");
            break;

          case "ADMIN_LOGISTICA":
            navigate("/logistica");
            break;

          case "ADMIN_CONTABILIDAD":
            navigate("/contabilidad");
            break;

          case "ADMIN_VENTAS":
            navigate("/ventas");
            break;

          default:
            navigate("/");

        }

      }, 900);

    } catch {

      setStatus("error");

      setTimeout(() => {
        setStatus("idle");
      }, 2500);

    }

  };

  const buttonLabel = {
    idle: "Ingresar al sistema",
    loading: "Verificando",
    error: "Ingresar al sistema",
    success: "Acceso correcto"
  }[status];

  return (

    <div className="login-page">

      <PublicHeader showTopbar={false} />

      <main className="login-main">

        <div className="login-container">

          {/* PANEL IZQUIERDO */}

          <section className="login-left">

            <span className="platform-badge">
              Plataforma empresarial activa
            </span>

            <h1 className="login-title">
              Sistema de Inventarios
            </h1>

            <p className="login-description">
              Gestión inteligente de inventarios, control operativo y análisis
              estratégico en tiempo real.
            </p>
            

            <ul className="login-features">
              <li>
                <span className="feature-icon"><IconBox /></span>
                Control de stock y movimientos
              </li>
              <li>
                <span className="feature-icon"><IconChart /></span>
                Indicadores en tiempo real
              </li>
              <li>
                <span className="feature-icon"><IconShield /></span>
                Acceso seguro según tu rol
              </li>
            </ul>

          </section>

          {/* FORMULARIO */}

          <section className="login-right">

            <form className="login-panel" onSubmit={handleSubmit}>

              <header className="login-panel-head">
                <h2>Acceso al sistema</h2>
                <p className="login-subtitle">
                  Ingresa tus credenciales para continuar
                </p>
              </header>

              <div className="input-group">

                <label htmlFor="login-correo">Correo corporativo</label>

                <div className="login-field">
                  <span className="login-field-icon"><IconUser /></span>
                  <input
                    id="login-correo"
                    type="email"
                    autoComplete="username"
                    placeholder="usuario@empresa.com"
                    value={form.correo}
                    onChange={(e) =>
                      setForm({ ...form, correo: e.target.value })
                    }
                    required
                  />
                </div>

              </div>

              <div className="input-group">

                <label htmlFor="login-password">Contraseña</label>

                <div className="login-field">
                  <span className="login-field-icon"><IconLock /></span>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Ingresa tu contraseña"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    required
                  />
                  <button
                    type="button"
                    className="login-field-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  >
                    <IconEye off={showPassword} />
                  </button>
                </div>

              </div>

              <button
                type="submit"
                className={`login-btn ${status === "success" ? "is-success" : ""}`}
                disabled={status === "loading" || status === "success"}
              >
                {status === "loading" && <span className="spinner" aria-hidden="true"></span>}
                <span>{buttonLabel}</span>
              </button>

              <div className="login-feedback" role="alert" aria-live="polite">
                {status === "error" && (
                  <div className="error-msg">
                    Correo o contraseña incorrectos. Revisa tus datos e inténtalo de nuevo.
                  </div>
                )}
              </div>

              <div className="login-terms">
                <IconLock />
                <span>Uso exclusivo para personal autorizado</span>
              </div>

            </form>

          </section>

        </div>

      </main>

      {/* FOOTER RESUMIDO */}

      <footer className="login-footer">
        <p>© 2026 GRUPO RPC. Todos los derechos reservados.</p>
        <p>Productos de limpieza para tu hogar y negocio</p>
      </footer>

    </div>

  );

}