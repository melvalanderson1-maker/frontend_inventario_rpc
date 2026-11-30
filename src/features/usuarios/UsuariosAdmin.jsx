import React, { useEffect, useState, useMemo } from "react";import adminApi from "../../api/adminApi";
import "./UsuariosAdmin.css";
import Swal from "sweetalert2";
import LoadingOverlay from "../../shared/loading/LoadingOverlay";

const Svg = ({ children, size = 18 }) => (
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

const Icon = {
  users: (
    <Svg size={22}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Svg>
  ),
  userPlus: (
    <Svg>
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="23" y1="11" x2="17" y2="11" />
    </Svg>
  ),
  save: (
    <Svg>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </Svg>
  ),
  reset: (
    <Svg>
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
    </Svg>
  ),
  eye: (
    <Svg>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  ),
  eyeOff: (
    <Svg>
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </Svg>
  ),
  key: (
    <Svg>
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </Svg>
  ),
  edit: (
    <Svg>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </Svg>
  ),
  trash: (
    <Svg>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </Svg>
  ),
  alert: (
    <Svg size={14}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </Svg>
  ),
  close: (
    <Svg>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </Svg>
  ),
  search: (
    <Svg size={16}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </Svg>
  ),
};

// Iconos como texto, solo para el SweetAlert de "Resetear contraseña"
const svgStr = (inner) =>
  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

const SVG_EYE = svgStr(
  '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
);
const SVG_EYE_OFF = svgStr(
  '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>'
);

export default function UsuariosAdmin() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [busqueda, setBusqueda] = useState("");


  // 🔐 evaluar seguridad de contraseña
  const evaluarPassword = (password) => {
    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return { nivel: "Débil", color: "#b91c1c", valor: 30 };
    if (score === 3 || score === 4) return { nivel: "Media", color: "#d99a06", valor: 65 };
    return { nivel: "Fuerte", color: "#15803d", valor: 100 };
  };


  // form state (create / edit)
  const [form, setForm] = useState({
    correo: "",
    contraseña: "",
    nombre: "",
    apellido_paterno: "",
    apellido_materno: "",
    numero_documento: "",
    telefono: "",
    rol: "ADMIN_MAX",
    estado: "ACTIVO",
  });
  const [editingId, setEditingId] = useState(null);

  // 👇 AGREGA AQUÍ
  const correoExiste =
    form.correo &&
    usuarios.some(
      (u) =>
        u.correo.toLowerCase() === form.correo.toLowerCase() &&
        u.id !== editingId // 👈 clave
    );


  useEffect(() => {
    fetchUsuarios();
  }, []);

    // 🔎 Buscador inteligente: ignora tildes y mayúsculas, y exige que
  // TODAS las palabras escritas aparezcan en algún dato del usuario
  const normalizar = (txt) =>
    String(txt ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const usuariosFiltrados = useMemo(() => {
    const palabras = normalizar(busqueda).split(/\s+/).filter(Boolean);
    if (palabras.length === 0) return usuarios;

    return usuarios.filter((u) => {
      const texto = normalizar(
        [
          u.correo,
          u.nombre,
          u.apellido_paterno,
          u.apellido_materno,
          u.numero_documento,
          u.telefono,
          u.rol,
          u.estado,
        ].join(" ")
      );
      return palabras.every((p) => texto.includes(p));
    });
  }, [usuarios, busqueda]);

  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      const res = await adminApi.listarUsuarios();
      setUsuarios(res.data.usuarios || res.data);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "No se pudieron cargar los usuarios", "error");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      correo: "",
      contraseña: "",
      nombre: "",
      apellido_paterno: "",
      apellido_materno: "",
      numero_documento: "",
      telefono: "",
      rol: "ADMIN_MAX",
      estado: "ACTIVO",
    });
    setEditingId(null);
    setPasswordStrength(null);
    setShowPassword(false);
  };

    const cerrarModal = () => {
    resetForm();
    setShowModal(false);
  };

  const abrirCrear = () => {
    resetForm(); // formulario totalmente limpio
    setShowModal(true);
  };

const handleSubmit = async (e) => {
e.preventDefault();

// Validaciones básicas
if (!form.correo || !form.nombre || !form.apellido_paterno || (!editingId && !form.contraseña)) {
    Swal.fire("Error", "Faltan datos obligatorios", "warning");
    return;
}

// Validación DNI (8 dígitos)
// Validación número de documento (DNI Perú = 8 dígitos)
if (form.numero_documento && !/^\d{8}$/.test(form.numero_documento)) {
  Swal.fire("Error", "El número de documento debe tener 8 dígitos", "warning");
  return;
}


// Teléfono / celular (9 dígitos)
if (form.telefono && !/^\d{9}$/.test(form.telefono)) {
    Swal.fire("Error", "El teléfono debe tener 9 dígitos", "warning");
    return;
}

// Validación de correo
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(form.correo)) {
    Swal.fire("Error", "Correo inválido", "warning");
    return;
}


// 🔐 validar seguridad de contraseña
if (!editingId && passwordStrength?.nivel === "Débil") {
  Swal.fire(
    "Contraseña insegura",
    "La contraseña debe ser al menos MEDIA o FUERTE",
    "warning"
  );
  return;
}


try {
    if (editingId) {
    const payload = { ...form };
    // no enviar contraseña vacía al editar
    if (!payload.contraseña) delete payload.contraseña;
    await adminApi.actualizarUsuario(editingId, payload);
    Swal.fire("Éxito", "Usuario actualizado", "success");
    } else {
    await adminApi.crearUsuario(form);
    Swal.fire("Éxito", "Usuario creado", "success");
    }
    cerrarModal();
    fetchUsuarios();
} catch (err) {
  console.error(err);

  const data = err.response?.data;

  // 🎯 errores de duplicado
  if (data?.code === "DUPLICADO") {
    Swal.fire({
      title: "No se pudo crear el usuario",
      html: `
        <ul style="text-align:left">
          ${data.errores.map(e => `<li>${e}</li>`).join("")}
        </ul>
      `,
      icon: "warning"
    });
    return;
  }

  Swal.fire(
    "Error",
    data?.msg || "Error guardando usuario",
    "error"
  );
}

};


  const handleEdit = (u) => {
    setEditingId(u.id);

    // 👇 LIMPIAR ESTADOS DE CONTRASEÑA
    setPasswordStrength(null);
    setShowPassword(false);

    setForm({
      correo: u.correo || "",
      contraseña: "", // 👈 vacío
      nombre: u.nombre || "",
      apellido_paterno: u.apellido_paterno || "",
      apellido_materno: u.apellido_materno || "",
      numero_documento: u.numero_documento || "",
      telefono: u.telefono || "",
      rol: u.rol || "ADMIN_MAX",
      estado: u.estado || "ACTIVO",
    });

    setShowModal(true);
  };


  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Eliminar usuario",
      text: "¿Desea eliminar este usuario?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#b91c1c",
      cancelButtonColor: "#0f5fb8",
      confirmButtonText: "Sí, eliminar",
    });
    if (result.isConfirmed) {
      try {
        await adminApi.eliminarUsuario(id);
        Swal.fire("Eliminado", "Usuario eliminado correctamente", "success");
        fetchUsuarios();
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "No se pudo eliminar el usuario", "error");
      }
    }
  };

 const handleResetPassword = async (usuario) => {
  let nuevaPassword = "";
  let fuerza = null;
  let mostrar = false;

  const { isConfirmed } = await Swal.fire({
    title: "Resetear contraseña",
    html: `
      <div class="ua-swal-field">
        <input
          type="password"
          id="swal-password"
          class="swal2-input ua-swal-input"
          placeholder="Nueva contraseña"
          autocomplete="new-password"
        />
        <button
          type="button"
          id="toggle-password"
          class="ua-swal-toggle"
          title="Mostrar / Ocultar contraseña"
        >${SVG_EYE}</button>
      </div>
      <div class="ua-swal-track">
        <div id="password-bar" class="ua-swal-bar"></div>
      </div>
      <small id="password-text" class="ua-swal-text"></small>
    `,
    showCancelButton: true,
    confirmButtonText: "Guardar",
    confirmButtonColor: "#0f5fb8",
    cancelButtonText: "Cancelar",
    focusConfirm: false,

    preConfirm: () => {
      if (!nuevaPassword) {
        Swal.showValidationMessage("Ingrese una contraseña");
        return false;
      }
      if (fuerza?.nivel === "Débil") {
        Swal.showValidationMessage("Contraseña débil (mínimo MEDIA)");
        return false;
      }
      return true;
    },

    didOpen: () => {
      const input = document.getElementById("swal-password");
      const bar = document.getElementById("password-bar");
      const text = document.getElementById("password-text");
      const toggle = document.getElementById("toggle-password");

      // 👁️ MOSTRAR / OCULTAR
      toggle.addEventListener("click", () => {
        mostrar = !mostrar;
        input.type = mostrar ? "text" : "password";
        toggle.innerHTML = mostrar ? SVG_EYE_OFF : SVG_EYE;
      });

      // 🐵 FUERZA DE CONTRASEÑA
      input.addEventListener("input", (e) => {
        nuevaPassword = e.target.value;

        if (!nuevaPassword) {
          bar.style.width = "0";
          text.innerText = "";
          return;
        }

        fuerza = evaluarPassword(nuevaPassword);

        bar.style.width = fuerza.valor + "%";
        bar.style.backgroundColor = fuerza.color;

        text.innerText = `Seguridad: ${fuerza.nivel}`;
        text.style.color = fuerza.color;
      });
    }
  });

  if (isConfirmed) {
    try {
      await adminApi.actualizarUsuario(usuario.id, {
        contraseña: nuevaPassword
      });

      Swal.fire("Éxito", "Contraseña actualizada correctamente", "success");
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.msg || "No se pudo cambiar la contraseña",
        "error"
      );
    }
  }
};



    const DOMINIOS_PERMITIDOS = [
      "gmail.com",
      "outlook.com",
      "hotmail.com",
      "yahoo.com",
      "icloud.com",
      "multilimpsac.com"
    ];

  return (
    <div className="usuarios-admin">
      <LoadingOverlay
        show={loading}
        title="Cargando usuarios"
        subtitle="Obteniendo la lista de usuarios..."
      />

      {/* ENCABEZADO */}
      <header className="ua-header">
        <span className="ua-header-icon">{Icon.users}</span>
        <div className="ua-header-text">
          <h2>Gestión de Usuarios</h2>
          <p>Crea, edita y administra el acceso de los usuarios del sistema</p>
        </div>
        <span className="ua-count">
          {busqueda
            ? `${usuariosFiltrados.length} de ${usuarios.length} usuarios`
            : `${usuarios.length} usuarios`}
        </span>
        <button type="button" className="btn primary ua-new" onClick={abrirCrear}>
          {Icon.userPlus}
          <span>Crear nuevo</span>
        </button>
      </header>

      {/* FORMULARIO */}
      {showModal && (
      <div className="ua-modal-backdrop">
      <form
        className="usuario-form ua-modal"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
      >
        <div className="ua-card-head">
          <div className="ua-card-title">
            <h3>{editingId ? "Editar usuario" : "Crear usuario"}</h3>
            {editingId && (
              <span className="ua-chip">Editando ID {editingId}</span>
            )}
          </div>
          <button
            type="button"
            className="ua-close"
            onClick={cerrarModal}
            aria-label="Cerrar"
            title="Cerrar"
          >
            {Icon.close}
          </button>
        </div>

        <div className="ua-grid">
          {/* Correo */}
          <div className="field ua-c3">
            <label htmlFor="ua-correo">Correo *</label>
            <input
              id="ua-correo"
              name="correo"
              placeholder="Correo"
              value={form.correo}
              onChange={(e) => {
                const value = e.target.value.toLowerCase();

                // formato básico de correo
                if (!/^[^\s@]*@?[^\s@]*\.?[^\s@]*$/.test(value)) return;

                setForm({ ...form, correo: value });
              }}
              onBlur={() => {
                if (!form.correo) return;

                const [, dominio] = form.correo.split("@");

                if (!dominio || !DOMINIOS_PERMITIDOS.includes(dominio)) {
                  Swal.fire(
                    "Correo no permitido",
                    `Dominios aceptados: ${DOMINIOS_PERMITIDOS.map((d) => `@${d}`).join(", ")}`,
                    "warning"
                  );
                  setForm({ ...form, correo: "" });
                }
              }}
              required
            />

            {form.correo &&
              (() => {
                const dominio = form.correo.split("@")[1];
                return dominio && !DOMINIOS_PERMITIDOS.includes(dominio) ? (
                  <small className="error-text">
                    {Icon.alert}
                    Dominios permitidos (gmail, outlook, hotmail, yahoo, icloud)
                  </small>
                ) : null;
              })()}

            {correoExiste && (
              <small className="error-text">
                {Icon.alert}
                Este correo ya existe
              </small>
            )}
          </div>

          {/* Contraseña */}
          <div className="field ua-c3">
            <label htmlFor="ua-pass">Contraseña{!editingId && " *"}</label>
            <div className="ua-input-wrap">
              <input
                id="ua-pass"
                type={showPassword ? "text" : "password"}
                name="contraseña"
                placeholder="Contraseña"
                value={form.contraseña || ""}
                onChange={(e) => {
                  const value = e.target.value;
                  setForm({ ...form, contraseña: value });

                  if (value) {
                    setPasswordStrength(evaluarPassword(value));
                  } else {
                    setPasswordStrength(null);
                  }
                }}
                required={!editingId}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                title="Mostrar / Ocultar contraseña"
                aria-label="Mostrar u ocultar contraseña"
              >
                {showPassword ? Icon.eyeOff : Icon.eye}
              </button>
            </div>

            {passwordStrength && (
              <div className="ua-strength">
                <div className="ua-strength-track">
                  <div
                    className="ua-strength-bar"
                    style={{
                      width: `${passwordStrength.valor}%`,
                      backgroundColor: passwordStrength.color,
                    }}
                  />
                </div>
                <small style={{ color: passwordStrength.color }}>
                  Seguridad: {passwordStrength.nivel}
                </small>
              </div>
            )}
          </div>

          {/* Nombre y apellidos */}
          <div className="field ua-c2">
            <label htmlFor="ua-nombre">Nombre *</label>
            <input
              id="ua-nombre"
              name="nombre"
              placeholder="Nombre"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              required
            />
          </div>

          <div className="field ua-c2">
            <label htmlFor="ua-ap">Apellido paterno *</label>
            <input
              id="ua-ap"
              name="apellido_paterno"
              placeholder="Apellido paterno"
              value={form.apellido_paterno}
              onChange={(e) =>
                setForm({ ...form, apellido_paterno: e.target.value })
              }
              required
            />
          </div>

          <div className="field ua-c2">
            <label htmlFor="ua-am">Apellido materno</label>
            <input
              id="ua-am"
              name="apellido_materno"
              placeholder="Apellido materno"
              value={form.apellido_materno}
              onChange={(e) =>
                setForm({ ...form, apellido_materno: e.target.value })
              }
            />
          </div>

          {/* DNI y teléfono */}
          <div className="field ua-c3">
            <label htmlFor="ua-dni">DNI</label>
            <input
              id="ua-dni"
              name="numero_documento"
              placeholder="DNI (8 dígitos)"
              value={form.numero_documento}
              maxLength={8}
              inputMode="numeric"
              onChange={(e) =>
                setForm({
                  ...form,
                  numero_documento: e.target.value.replace(/\D/g, ""),
                })
              }
            />
          </div>

          <div className="field ua-c3">
            <label htmlFor="ua-tel">Teléfono</label>
            <input
              id="ua-tel"
              name="telefono"
              placeholder="Teléfono (9 dígitos, empieza con 9)"
              value={form.telefono}
              maxLength={9}
              inputMode="numeric"
              onChange={(e) => {
                let value = e.target.value.replace(/\D/g, ""); // solo números

                // obligar a que empiece con 9
                if (value.length > 0 && value[0] !== "9") {
                  return;
                }

                setForm({ ...form, telefono: value });
              }}
            />
          </div>

          {/* Rol y estado */}
          <div className="field ua-c3">
            <label htmlFor="ua-rol">Rol</label>
            <select
              id="ua-rol"
              value={form.rol}
              onChange={(e) => setForm({ ...form, rol: e.target.value })}
            >
              <option value="ADMIN_MAX">ADMIN_MAX</option>
              <option value="ADMIN_COMPRAS">ADMIN_COMPRAS</option>
              <option value="ADMIN_LOGISTICA">ADMIN_LOGISTICA</option>
              <option value="ADMIN_CONTABILIDAD">ADMIN_CONTABILIDAD</option>
              <option value="ADMIN_VENTAS">ADMIN_VENTAS</option>
            </select>
          </div>

          <div className="field ua-c3">
            <label htmlFor="ua-estado">Estado</label>
            <select
              id="ua-estado"
              value={form.estado}
              onChange={(e) => setForm({ ...form, estado: e.target.value })}
            >
              <option value="ACTIVO">ACTIVO</option>
              <option value="INACTIVO">INACTIVO</option>
              <option value="SUSPENDIDO">SUSPENDIDO</option>
            </select>
          </div>
        </div>

        <div className="ua-actions">
          <button type="button" className="btn" onClick={cerrarModal}>
            <span>Cancelar</span>
          </button>

          <button type="submit" className="btn primary" disabled={correoExiste}>
            {editingId ? Icon.save : Icon.userPlus}
            <span>{editingId ? "Guardar cambios" : "Crear usuario"}</span>
          </button>
        </div>
      </form>
      </div>
      )}

      {/* LISTADO */}
      <section className="ua-list">
        <div className="ua-card-head ua-list-head">
          <h3>Usuarios</h3>

          <div className="ua-search">
            {Icon.search}
            <input
              type="text"
              placeholder="Buscar por nombre, correo, DNI, rol..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar usuarios"
            />
            {busqueda && (
              <button
                type="button"
                className="ua-search-clear"
                onClick={() => setBusqueda("")}
                aria-label="Borrar búsqueda"
              >
                {Icon.close}
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <p className="ua-loading">Cargando...</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Correo</th>
                  <th>Contraseña</th>
                  <th>Nombre</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.length === 0 && (
                  <tr className="ua-empty-row">
                    <td colSpan={7}>No se encontraron usuarios</td>
                  </tr>
                )}

                {usuariosFiltrados.map((u, index) => (
                  <tr key={u.id}>
                    <td data-label="N°">{usuarios.indexOf(u) + 1}</td>
                    <td data-label="Correo" className="ua-td-mail">
                      {u.correo}
                    </td>
                    <td data-label="Contraseña">
                      <div className="ua-pass-cell">
                        <span className="ua-dots">
                          {u.contraseña_hash ? "••••••" : ""}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleResetPassword(u)}
                          className="ua-icon-btn"
                          title="Resetear contraseña"
                          aria-label="Resetear contraseña"
                        >
                          {Icon.key}
                        </button>
                      </div>
                    </td>
                    <td data-label="Nombre">
                      {u.nombre} {u.apellido_paterno}
                    </td>
                    <td data-label="Rol">
                      <span className="ua-role">{u.rol}</span>
                    </td>
                    <td data-label="Estado">
                      <span
                        className={`ua-status ua-status--${(u.estado || "").toLowerCase()}`}
                      >
                        {u.estado}
                      </span>
                    </td>
                    <td data-label="Acciones">
                      <div className="ua-row-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(u)}
                          className="btn small"
                        >
                          {Icon.edit}
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u.id)}
                          className="btn small danger"
                        >
                          {Icon.trash}
                          <span>Eliminar</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
