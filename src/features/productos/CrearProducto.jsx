import React, { useEffect, useMemo, useRef, useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import "./CrearProducto.css";
import MovimientoSaldoInicial from "../Movimientos/MovimientoSaldoInicial";

function Svg({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const IconCaja = (
  <Svg>
    <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
    <path d="m3 8 9 5 9-5" />
    <path d="M12 13v8" />
  </Svg>
);

const IconCapas = (
  <Svg>
    <path d="m12 3 9 5-9 5-9-5z" />
    <path d="m3 13 9 5 9-5" />
  </Svg>
);

const IconMov = (
  <Svg>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </Svg>
);

const IconCheck = (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

function CardHead({ icon, titulo, sub }) {
  return (
    <div className="cp-card-head">
      <div className="cp-card-icon">{icon}</div>
      <div>
        <div className="cp-card-title">{titulo}</div>
        {sub && <div className="cp-card-sub">{sub}</div>}
      </div>
    </div>
  );
}

function CampoSelectNuevo({
  label,
  nameId,
  nameNuevo,
  options,
  value,
  valueNuevo,
  onChange
}) {
  const [modoNuevo, setModoNuevo] = useState(Boolean(valueNuevo));

  const emitir = (name, val) => onChange({ target: { name, value: val } });

  const abrirNuevo = () => {
    emitir(nameId, "");
    setModoNuevo(true);
  };

  const volverALista = () => {
    emitir(nameNuevo, "");
    setModoNuevo(false);
  };

  return (
    <div className="cp-field">
      <label className="cp-label">{label}</label>

      {!modoNuevo ? (
        <div className="cp-select-nuevo">
          <select
            name={nameId}
            value={value}
            onChange={e => emitir(nameId, e.target.value)}
          >
            <option value="">Seleccionar</option>
            {options.map(o => (
              <option key={o.id} value={o.id}>{o.nombre}</option>
            ))}
          </select>

          <button type="button" className="cp-nuevo-btn" onClick={abrirNuevo}>
            + Nuevo
          </button>
        </div>
      ) : (
        <div className="cp-select-nuevo">
          <input
            type="text"
            maxLength={100}
            autoFocus
            placeholder={`Nuevo ${label.toLowerCase()}`}
            value={valueNuevo}
            onChange={e => emitir(nameNuevo, e.target.value)}
          />

          <button
            type="button"
            className="cp-volver"
            onClick={volverALista}
            title="Volver a la lista"
          >
            ←
          </button>
        </div>
      )}
    </div>
  );
}

export default function CrearProducto({ onCerrar, onGuardado } = {}) {
  const navigate = useNavigate();

  const [tipoProducto, setTipoProducto] = useState("simple");
  const [categorias, setCategorias] = useState([]);
  const [atributos, setAtributos] = useState([]);
  const [modelos, setModelos] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(false);

  const [crearMovimiento, setCrearMovimiento] = useState(false);
  const [tipoMovimiento, setTipoMovimiento] = useState("saldo_inicial");

  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [productoCreadoId, setProductoCreadoId] = useState(null);
  const [cerrandoMov, setCerrandoMov] = useState(false);

  const [codigoExiste, setCodigoExiste] = useState(false);
  const [verificandoCodigo, setVerificandoCodigo] = useState(false);
  const [mostrarModalCodigo, setMostrarModalCodigo] = useState(false);
  const ultimoCodigoAvisado = useRef("");
  const ultimoCodigoVerificado = useRef("");
  const idVerificacion = useRef(0);

  const ultimaVarianteVerificada = useRef("");
  const variantesAvisadas = useRef(new Set());
  const idVerifVariante = useRef(0);

  const [codigosVariantesError, setCodigosVariantesError] = useState({});
  const [verificandoVariante, setVerificandoVariante] = useState({});
  const [mostrarModalVariante, setMostrarModalVariante] = useState(false);
  const [codigoVarianteDuplicado, setCodigoVarianteDuplicado] = useState("");

  /* NUEVA CATEGORÍA */
  const [modoNuevaCategoria, setModoNuevaCategoria] = useState(false);
  const [categoriaNuevaNombre, setCategoriaNuevaNombre] = useState("");
  const [creandoCategoria, setCreandoCategoria] = useState(false);
  const [errorCategoria, setErrorCategoria] = useState("");

  /* PRODUCTO BASE */
  const [producto, setProducto] = useState({
    codigo: "",
    descripcion: "",
    categoria_id: "",
    modelo_id: "",
    modelo_nuevo: "",
    marca_id: "",
    marca_nuevo: "",
    imagen: null
  });

  /* ATRIBUTOS SIMPLE */
  const [atributosValores, setAtributosValores] = useState({});

  /* VARIANTES */
  const [variantes, setVariantes] = useState([]);
  const [varianteActiva, setVarianteActiva] = useState(0);

  const atributosCompletos =
    atributos.length === 0 ||
    atributos.every(a => atributosValores[a.id]?.trim() !== "");

  const productoSimpleValido =
    producto.codigo.trim() !== "" &&
    producto.categoria_id !== "" &&
    (
      producto.descripcion.trim() !== "" ||
      atributosCompletos
    );

      /* VISTA PREVIA IMAGEN PRODUCTO */
  const previewProducto = useMemo(
    () => (producto.imagen ? URL.createObjectURL(producto.imagen) : null),
    [producto.imagen]
  );

  useEffect(() => {
    return () => {
      if (previewProducto) URL.revokeObjectURL(previewProducto);
    };
  }, [previewProducto]);

  /* =========================
     CARGAS INICIALES
  ==========================*/
  const cargarListas = () => {
    api.get("/api/categorias")
      .then(res => setCategorias(res.data || []))
      .catch(() => {});

    api.get("/api/compras/modelos")
      .then(res => setModelos(res.data || []))
      .catch(() => {});

    api.get("/api/compras/marcas")
      .then(res => setMarcas(res.data || []))
      .catch(() => {});
  };

  useEffect(() => {
    cargarListas();
  }, []);

  useEffect(() => {
    if (!producto.categoria_id) {
      setAtributos([]);
      setAtributosValores({});
      return;
    }

    api.get(`/api/atributos?categoria=${producto.categoria_id}`)
      .then(res => {
        setAtributos(res.data || []);
        setAtributosValores({});
      })
      .catch(() => setAtributos([]));
  }, [producto.categoria_id]);

  /* =========================
     HANDLERS
  ==========================*/
  const onChangeProducto = e => {
    const { name, value } = e.target;
    setProducto(prev => ({ ...prev, [name]: value }));
  };

  const onChangeImagenProducto = e => {
    setProducto(prev => ({ ...prev, imagen: e.target.files[0] }));
  };

  const onChangeAtributo = (id, value) => {
    setAtributosValores(prev => ({ ...prev, [id]: value }));
  };

  /* =========================
     NUEVA CATEGORÍA
  ==========================*/
  const abrirNuevaCategoria = () => {
    setModoNuevaCategoria(true);
    setErrorCategoria("");
    setCategoriaNuevaNombre("");
    setProducto(prev => ({ ...prev, categoria_id: "" }));
  };

  const cerrarNuevaCategoria = () => {
    setModoNuevaCategoria(false);
    setCategoriaNuevaNombre("");
    setErrorCategoria("");
  };

  const seleccionarCategoriaCreada = cat => {
    setCategorias(prev => {
      const existe = prev.some(c => String(c.id) === String(cat.id));
      const lista = existe ? prev : [...prev, { id: cat.id, nombre: cat.nombre }];
      return [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre));
    });
    setProducto(prev => ({ ...prev, categoria_id: String(cat.id) }));
    cerrarNuevaCategoria();
  };

  const crearCategoria = async () => {
    const nombre = categoriaNuevaNombre.trim();

    if (!nombre) {
      setErrorCategoria("Escribe el nombre de la categoría");
      return;
    }

    try {
      setCreandoCategoria(true);
      setErrorCategoria("");

      const res = await api.post("/api/compras/categorias", { nombre });
      seleccionarCategoriaCreada(res.data);
    } catch (err) {
      // Si ya existe, la seleccionamos en vez de fallar
      if (err.response?.status === 409 && err.response.data?.categoria) {
        seleccionarCategoriaCreada(err.response.data.categoria);
      } else {
        setErrorCategoria(
          err.response?.data?.error || "No se pudo crear la categoría"
        );
      }
    } finally {
      setCreandoCategoria(false);
    }
  };

  const agregarVariante = () => {
    setVariantes(prev => {
      const baseAtributos =
        prev.length > 0 ? { ...prev[0].atributos } : {};

      return [
        ...prev,
        {
          codigo_modelo: producto.codigo || "",
          atributos: baseAtributos,
          imagen: null
        }
      ];
    });

    setVarianteActiva(variantes.length);
  };

  const eliminarVariante = index => {
    setVariantes(prev => {
      const copia = [...prev];
      copia.splice(index, 1);
      return copia;
    });

    setVarianteActiva(prev => {
      if (index === prev) return Math.max(0, prev - 1);
      if (index < prev) return prev - 1;
      return prev;
    });
  };

  const onChangeVariante = (campo, valor) => {
    const copia = [...variantes];
    copia[varianteActiva][campo] = valor;
    setVariantes(copia);
  };

  const onChangeVarianteAtributo = (atributoId, valor) => {
    const copia = [...variantes];
    copia[varianteActiva].atributos[atributoId] = valor;
    setVariantes(copia);
  };

  const varianteCompleta = (v, index) => {
    if (!v.codigo_modelo) return false;
    if (v.codigo_modelo === producto.codigo) return false;

    if (index === 0) {
      for (let a of atributos) {
        if (!v.atributos[a.id]?.trim()) return false;
      }
    }
    return true;
  };

  const todasLasVariantesCompletas =
    tipoProducto === "simple"
      ? productoSimpleValido
      : variantes.length > 0 &&
        variantes.every((v, i) => varianteCompleta(v, i));

  const cambiarTipo = tipo => {
    setTipoProducto(tipo);
    setVariantes([]);
    setAtributosValores({});
    cerrarNuevaCategoria();
    setProducto({
      codigo: "",
      descripcion: "",
      categoria_id: "",
      modelo_id: "",
      modelo_nuevo: "",
      marca_id: "",
      marca_nuevo: "",
      imagen: null
    });
  };

  const verificarCodigoEnBD = async (codigo) => {
    const limpio = (codigo || "").trim();

    if (!limpio) {
      setCodigoExiste(false);
      ultimoCodigoVerificado.current = "";
      return;
    }

    // Si ya verificamos este mismo código, no repetir
    if (limpio === ultimoCodigoVerificado.current) return;
    ultimoCodigoVerificado.current = limpio;

    const miId = ++idVerificacion.current;

    try {
      setVerificandoCodigo(true);
      const res = await api.get(`/api/compras/productos/existe-codigo/${limpio}`);

      // Respuesta vieja de una letra anterior: se ignora
      if (miId !== idVerificacion.current) return;

      if (res.data.existe) {
        setCodigoExiste(true);

        if (ultimoCodigoAvisado.current !== limpio) {
          ultimoCodigoAvisado.current = limpio;
          setMostrarModalCodigo(true);
        }
      } else {
        setCodigoExiste(false);
      }
    } catch (err) {
      ultimoCodigoVerificado.current = "";
      console.error("❌ Error verificando código:", err);
    } finally {
      if (miId === idVerificacion.current) setVerificandoCodigo(false);
    }
  };

    useEffect(() => {
    const valor = producto.codigo.trim();

    if (valor.length < 3) {
      setCodigoExiste(false);
      ultimoCodigoVerificado.current = "";
      return;
    }

    const t = setTimeout(() => verificarCodigoEnBD(valor), 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [producto.codigo]);

  const verificarCodigoVarianteEnBD = async (codigo, index) => {
    const limpio = (codigo || "").trim();
    if (!limpio) return;

    // No repetir la verificación del mismo código en la misma variante
    const clave = `${index}:${limpio}`;
    if (clave === ultimaVarianteVerificada.current) return;
    ultimaVarianteVerificada.current = clave;

    const avisar = () => {
      // El modal sale una sola vez por cada código repetido
      if (variantesAvisadas.current.has(clave)) return;
      variantesAvisadas.current.add(clave);
      setCodigoVarianteDuplicado(limpio);
      setMostrarModalVariante(true);
    };

    // 1) Repetido dentro del mismo formulario (otra variante)
    if (codigoVarianteRepetido(limpio, index)) {
      avisar();
      return;
    }

    // 2) Repetido en la base de datos
    const miId = ++idVerifVariante.current;

    try {
      setVerificandoVariante(prev => ({ ...prev, [index]: true }));

      const res = await api.get(
        `/api/compras/productos/existe-codigo-variante/${limpio}`
      );

      // Respuesta vieja de una letra anterior: se ignora
      if (miId !== idVerifVariante.current) return;

      if (res.data.existe) {
        setCodigosVariantesError(prev => ({ ...prev, [index]: true }));
        avisar();
      } else {
        setCodigosVariantesError(prev => ({ ...prev, [index]: false }));
      }
    } catch (err) {
      ultimaVarianteVerificada.current = "";
      console.error("❌ Error verificando código variante:", err);
    } finally {
      if (miId === idVerifVariante.current) {
        setVerificandoVariante(prev => ({ ...prev, [index]: false }));
      }
    }
  };



    useEffect(() => {
    const v = variantes[varianteActiva];
    if (!v) return;

    const valor = (v.codigo_modelo || "").trim();

    if (valor.length < 3) {
      setCodigosVariantesError(prev => ({ ...prev, [varianteActiva]: false }));
      ultimaVarianteVerificada.current = "";
      return;
    }

    const t = setTimeout(
      () => verificarCodigoVarianteEnBD(valor, varianteActiva),
      600
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variantes[varianteActiva]?.codigo_modelo, varianteActiva]);

  /* =========================
     GUARDAR REAL
  ==========================*/
  const guardarReal = async () => {

    if (
      codigoExiste ||
      Object.values(codigosVariantesError).some(v => v === true) ||
      codigoProductoChocaConVariantesLocales(producto.codigo)
    ) {
      alert("El código del producto no puede ser igual al de ninguna variante");
      return;
    }

    if (codigoExiste) {
      return;
    }

    if (!producto.descripcion || !producto.categoria_id) {
      return alert("Complete los campos obligatorios");
    }

    if (tipoProducto === "simple" && !producto.codigo) {
      return alert("El código es obligatorio");
    }

    if (tipoProducto === "variantes" && variantes.length === 0) {
      return alert("Debe agregar al menos una variante");
    }

    if (tipoProducto === "variantes") {
      const codigos = variantes.map(v => v.codigo_modelo);
      const duplicados = codigos.some((c, i) => codigos.indexOf(c) !== i);
      if (duplicados) return alert("Existen códigos de variantes repetidos");

      for (let v of variantes) {
        if (v.codigo_modelo === producto.codigo) {
          return alert("Cada variante debe tener un código distinto al código base");
        }
      }
    }

    const formData = new FormData();
    formData.append("tipo", tipoProducto);
    formData.append("producto", JSON.stringify(producto));
    formData.append("atributos", JSON.stringify(atributosValores));
    formData.append("variantes", JSON.stringify(variantes));

    if (producto.imagen) {
      formData.append("imagen_producto", producto.imagen);
    }

    variantes.forEach((v, i) => {
      if (v.imagen) {
        formData.append(`imagen_variante_${i}`, v.imagen);
      }
    });

    const token = localStorage.getItem("token");

    try {
      setLoading(true);
      const res = await api.post("/api/compras/productos", formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (crearMovimiento) {
        setProductoCreadoId(res.data.productoId);
      } else if (onGuardado) {
        onGuardado();
      } else {
        navigate("/app/productos");
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Error al guardar producto");
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     GUARDAR CON CONFIRMACIÓN
  ==========================*/
  const guardar = () => {
    if (crearMovimiento) {
      setMostrarConfirmacion(true);
    } else {
      guardarReal();
    }
  };

  const confirmarGuardar = () => {
    setMostrarConfirmacion(false);
    guardarReal();
  };

  const codigoVarianteRepetido = (codigo, indexActual) => {
    return variantes.some(
      (v, i) => i !== indexActual && v.codigo_modelo === codigo
    );
  };

  const codigoProductoChocaConVariantesLocales = codigo => {
    return variantes.some(v => v.codigo_modelo === codigo);
  };

    const finalizarFlujo = () => {
    if (onGuardado) onGuardado();
    else navigate("/app/productos");
  };

  // Animación de salida del modal de saldo inicial (220 ms) y luego cierra todo
  const cerrarMovimiento = () => {
    setCerrandoMov(true);
    setTimeout(finalizarFlujo, 220);
  };

  const cerrar = () => {
    if (onCerrar) onCerrar();
    else navigate(-1);
  };

  /* =========================
     RENDER
  ==========================*/
  return createPortal(
    <>
    <div className="cp-overlay">
    <div className={`erp-form ${productoCreadoId ? "atras" : ""}`}>
      <header className="erp-header">
        <div>
          <h2>Registro de producto</h2>
          <p>
            {tipoProducto === "simple"
              ? "Producto simple"
              : "Producto con variantes"}
          </p>
        </div>

        <div className="erp-header-right">
          <div className="cp-tipo-wrap">
            <div className="cp-tipo-toggle" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tipoProducto === "simple"}
                className={tipoProducto === "simple" ? "activo" : ""}
                onClick={() => tipoProducto !== "simple" && cambiarTipo("simple")}
              >
                Simple
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tipoProducto === "variantes"}
                className={tipoProducto === "variantes" ? "activo" : ""}
                onClick={() => tipoProducto !== "variantes" && cambiarTipo("variantes")}
              >
                Con variantes
              </button>
            </div>
          </div>

          <button
            type="button"
            className="cp-btn-cerrar"
            onClick={cerrar}
            title="Volver"
          >
            ✕
          </button>
        </div>
      </header>

      {/* ================= DATOS DEL PRODUCTO ================= */}
      <section className="card">
        <CardHead
          icon={IconCaja}
          titulo="Datos del producto"
          sub="Identificación e información general"
        />

        <div className="cp-product-grid">
          {/* IMAGEN */}
          <div className="cp-image-col">
            <div className="cp-image-box">
              {previewProducto ? (
                <img src={previewProducto} alt="Vista previa" />
              ) : (
                <span className="cp-image-empty">Sin imagen</span>
              )}
            </div>

            <label className="cp-file-btn">
              Seleccionar imagen
              <input
                type="file"
                accept="image/*"
                className="cp-file-input"
                onChange={onChangeImagenProducto}
              />
            </label>

            <span className="cp-file-name">
              {producto.imagen ? producto.imagen.name : "Ningún archivo"}
            </span>
          </div>

          {/* CAMPOS */}
          {/* CAMPOS */}
          <div className="cp-fields-col">
            {/* FILA 1: CÓDIGO + CATEGORÍA */}
            <div className="two-cols">
              <div
                className={`cp-field ${
                  codigoExiste ||
                  codigoProductoChocaConVariantesLocales(producto.codigo)
                    ? "has-error"
                    : ""
                }`}
              >
                <label className="cp-label">
                  {tipoProducto === "simple" ? "Código" : "Código base"}
                </label>
                <input
                  name="codigo"
                  value={producto.codigo}
                  onChange={onChangeProducto}
                  onBlur={e => verificarCodigoEnBD(e.target.value.trim())}
                />

                {codigoProductoChocaConVariantesLocales(producto.codigo) && (
                  <span className="cp-error">
                     Este código coincide con una variante del mismo producto
                  </span>
                )}

                {verificandoCodigo && (
                  <span className="cp-hint"> Verificando código...</span>
                )}
              </div>

              <div className={`cp-field ${errorCategoria ? "has-error" : ""}`}>
                <label className="cp-label">Categoría</label>

                {!modoNuevaCategoria ? (
                  <div className="cp-select-nuevo">
                    <select
                      name="categoria_id"
                      value={producto.categoria_id}
                      onChange={onChangeProducto}
                    >
                      <option value="">Seleccionar</option>
                      {categorias.map(c => (
                        <option key={c.id} value={c.id}>{c.nombre}</option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className="cp-nuevo-btn"
                      onClick={abrirNuevaCategoria}
                    >
                      + Nueva
                    </button>
                  </div>
                ) : (
                  <div className="cp-select-nuevo">
                    <input
                      type="text"
                      maxLength={100}
                      autoFocus
                      placeholder="Nombre de la nueva categoría"
                      value={categoriaNuevaNombre}
                      disabled={creandoCategoria}
                      onChange={e => {
                        setCategoriaNuevaNombre(e.target.value);
                        if (errorCategoria) setErrorCategoria("");
                      }}
                      onKeyDown={e => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          crearCategoria();
                        }
                      }}
                    />

                    <button
                      type="button"
                      className="cp-nuevo-btn cp-guardar"
                      onClick={crearCategoria}
                      disabled={creandoCategoria}
                    >
                      {creandoCategoria ? "Guardando..." : "Guardar"}
                    </button>

                    <button
                      type="button"
                      className="cp-volver"
                      onClick={cerrarNuevaCategoria}
                      disabled={creandoCategoria}
                      title="Volver a la lista"
                    >
                      ←
                    </button>
                  </div>
                )}

                {errorCategoria && (
                  <span className="cp-error">{errorCategoria}</span>
                )}
              </div>
            </div>

            {/* FILA 2: MODELO + MARCA */}
            <div className="two-cols">
              <CampoSelectNuevo
                key={`modelo-${tipoProducto}`}
                label="Modelo"
                nameId="modelo_id"
                nameNuevo="modelo_nuevo"
                options={modelos}
                value={producto.modelo_id}
                valueNuevo={producto.modelo_nuevo}
                onChange={onChangeProducto}
              />

              <CampoSelectNuevo
                key={`marca-${tipoProducto}`}
                label="Marca"
                nameId="marca_id"
                nameNuevo="marca_nuevo"
                options={marcas}
                value={producto.marca_id}
                valueNuevo={producto.marca_nuevo}
                onChange={onChangeProducto}
              />
            </div>

            {/* DESCRIPCIÓN */}
            <div className="cp-field" style={{ marginBottom: 0 }}>
              <label className="cp-label">Descripción</label>
              <textarea
                name="descripcion"
                value={producto.descripcion}
                onChange={onChangeProducto}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================= VARIANTES ================= */}
      {tipoProducto === "variantes" && (
        <section className="card">
          <CardHead
            icon={IconCapas}
            titulo="Variantes"
            sub="Agrega cada variante con su código y atributos"
          />

          <div className="tabs">
            {variantes.map((v, i) => (
              <div key={i} className="tab-wrapper">
                <button
                  type="button"
                  className={`tab ${
                    varianteActiva === i ? "activa" : ""
                  } ${varianteCompleta(v, i) ? "completa" : "incompleta"}`}
                  onClick={() => setVarianteActiva(i)}
                >
                  Variante {i + 1}
                </button>

                <button
                  type="button"
                  className="tab-remove"
                  title="Eliminar variante"
                  onClick={e => {
                    e.stopPropagation();
                    eliminarVariante(i);
                  }}
                >
                  ×
                </button>
              </div>
            ))}

            <button
              type="button"
              className="tab add"
              onClick={agregarVariante}
              disabled={!productoSimpleValido}
              title={
                !productoSimpleValido
                  ? "Complete código y categoría, y descripción o atributos"
                  : ""
              }
            >
              +
            </button>
          </div>

          {variantes[varianteActiva] && (
            <div className="variante-panel">
              <div
                className={`cp-field ${
                  codigosVariantesError[varianteActiva] ||
                  variantes[varianteActiva].codigo_modelo === producto.codigo ||
                  codigoVarianteRepetido(
                    variantes[varianteActiva].codigo_modelo,
                    varianteActiva
                  )
                    ? "has-error"
                    : ""
                }`}
              >
                <label className="cp-label">Código de la variante</label>
                <input
                  value={variantes[varianteActiva].codigo_modelo}
                  onChange={e =>
                    onChangeVariante("codigo_modelo", e.target.value)
                  }
                  onBlur={e =>
                    verificarCodigoVarianteEnBD(
                      e.target.value.trim(),
                      varianteActiva
                    )
                  }
                />

                {verificandoVariante[varianteActiva] && (
                  <span className="cp-hint"> Verificando código…</span>
                )}

                {variantes[varianteActiva].codigo_modelo === producto.codigo && (
                  <span className="cp-error">
                    ⚠ Debe agregar algo más para diferenciar esta variante
                  </span>
                )}


                <span className="cp-hint">
                  Ejemplo: <b>{producto.codigo}-ROJO</b>,{" "}
                  <b>{producto.codigo}-M</b>
                </span>
              </div>

              {atributos.length > 0 && (
                <div className="atributos-grid">
                  {atributos.map(a => (
                    <div className="cp-field" key={a.id}>
                      <label className="cp-label">{a.nombre}</label>
                      <input
                        value={variantes[varianteActiva].atributos[a.id] || ""}
                        onChange={e =>
                          onChangeVarianteAtributo(a.id, e.target.value)
                        }
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="cp-file-row">
                <label className="cp-file-btn">
                  Seleccionar imagen
                  <input
                    key={`imagen-${varianteActiva}`}
                    type="file"
                    accept="image/*"
                    className="cp-file-input"
                    onChange={e =>
                      onChangeVariante("imagen", e.target.files[0])
                    }
                  />
                </label>

                <span className="cp-file-name">
                  {variantes[varianteActiva].imagen
                    ? `📷 ${variantes[varianteActiva].imagen.name}`
                    : "Ningún archivo"}
                </span>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ================= ATRIBUTOS PRODUCTO SIMPLE ================= */}
      {tipoProducto === "simple" && atributos.length > 0 && (
        <section className="card">
          <CardHead
            icon={IconCaja}
            titulo="Atributos del producto"
            sub="Características según la categoría"
          />
          <div className="atributos-grid">
            {atributos.map(a => (
              <div className="cp-field" key={a.id}>
                <label className="cp-label">{a.nombre}</label>
                <input
                  value={atributosValores[a.id] || ""}
                  onChange={e => onChangeAtributo(a.id, e.target.value)}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= MOVIMIENTO INICIAL ================= */}
      <section className="card">
        <CardHead
          icon={IconMov}
          titulo="Movimiento inicial"
          sub="Opcional, se crea al guardar el producto"
        />

        <label className="cp-check">
          <input
            type="checkbox"
            checked={crearMovimiento}
            onChange={e => setCrearMovimiento(e.target.checked)}
          />
          ¿Desea crear un movimiento ahora?
        </label>

        {crearMovimiento && (
          <div className="cp-field" style={{ marginBottom: 0 }}>
            <label className="cp-label">Tipo de movimiento</label>
            <select
              value={tipoMovimiento}
              onChange={e => setTipoMovimiento(e.target.value)}
            >
              <option value="saldo_inicial">Saldo inicial</option>
              <option value="entrada">Entrada</option>
            </select>
          </div>
        )}
      </section>

      <footer className="acciones">
        <button type="button" onClick={cerrar}>Cancelar</button>
        <button
          type="button"
          onClick={guardar}
          disabled={
            loading ||
            !todasLasVariantesCompletas ||
            codigoExiste ||
            Object.values(codigosVariantesError).some(v => v === true)
          }
        >
          {loading ? "Guardando..." : "Guardar producto"}
        </button>
      </footer>

      {/* ================= MODAL DE CONFIRMACIÓN ================= */}
      {mostrarConfirmacion && (
        <div className="modal-backdrop">
          <div className="cp-confirm-card" role="dialog" aria-modal="true">
            <div className="cp-confirm-head">
              <div className="cp-confirm-icon">{IconCheck}</div>
              <h3>Confirmar producto y movimiento</h3>
            </div>

            <p className="cp-confirm-text">
              Se creará <b>1</b> producto y se registrará un movimiento de{" "}
              <b>{tipoMovimiento.replace("_", " ")}</b>.
            </p>

            <div className="cp-confirm-info">
              <div className="cp-confirm-row">
                <span>Código</span>
                <b>{producto.codigo || "—"}</b>
              </div>
              <div className="cp-confirm-row">
                <span>Tipo</span>
                <b>
                  {tipoProducto === "simple"
                    ? "Producto simple"
                    : `Con variantes (${variantes.length})`}
                </b>
              </div>
              <div className="cp-confirm-row">
                <span>Movimiento</span>
                <b className="cp-confirm-cap">
                  {tipoMovimiento.replace("_", " ")}
                </b>
              </div>
            </div>

            <div className="cp-confirm-actions">
              <button
                type="button"
                className="cp-confirm-cancel"
                onClick={() => setMostrarConfirmacion(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="cp-confirm-ok"
                onClick={confirmarGuardar}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarModalCodigo && (
        <div className="modal-backdrop">
          <div className="modal-card warning">
            <h3>⚠ Código no disponible</h3>
            <p>
              El código <b>{producto.codigo}</b> ya existe como producto o variante.
              <br />
              Debe usar un código totalmente diferente.
            </p>
            <div className="modal-actions">
              <button
                className="confirmar"
                onClick={() => setMostrarModalCodigo(false)}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarModalVariante && (
        <div className="modal-backdrop">
          <div className="modal-card warning">
            <h3>⚠ Código de variante duplicado</h3>
            <p>
              El código <b>{codigoVarianteDuplicado}</b> ya existe en el sistema.
              <br />
              Por favor ingrese uno diferente.
            </p>
            <div className="modal-actions">
              <button
                className="confirmar"
                onClick={() => setMostrarModalVariante(false)}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
    </div>

    {/* ================= MODAL SALDO INICIAL (sobre el modal de producto) ================= */}
    {productoCreadoId && (
      <div className={`cp-mov-overlay ${cerrandoMov ? "saliendo" : ""}`}>
        <MovimientoSaldoInicial
          modoModal
          productoId={productoCreadoId}
          tipo={tipoMovimiento}
          onGuardado={cerrarMovimiento}
          onCancelar={cerrarMovimiento}
        />
      </div>
    )}
    </>,
    document.body
  );
}