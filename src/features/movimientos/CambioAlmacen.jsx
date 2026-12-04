import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import api from "../../api/api";
import Toast from "../ui/Toast";
import { resolveImageUrl } from "../../utils/imageUrl";
import { usePermissions } from "../../auth/usePermissions.js";
import "./CambioAlmacen.css";

/* ===== Iconos (SVG de 16px, sin librerías) ===== */
const ICONOS = {
  volver: "M10 3L5 8l5 5",
  caja: "M8 1.5l5.5 3v6.5L8 14.5 2.5 11V4.5L8 1.5zM2.5 4.5L8 7.5l5.5-3M8 7.5v7",
  empresa: "M3 14V3h7v11M10 7h3v7M5.5 5.5h2M5.5 8h2M5.5 10.5h2",
  almacen: "M1.5 6.5L8 2.5l6.5 4V14h-13zM5 14V9.5h6V14",
  fabricante: "M2 14V7l4 2.5V7l4 2.5V3h4v11z",
  cambio: "M2 5h11l-3-3M14 11H3l3 3",
  lista: "M2 4h12M2 8h12M2 12h8",
  check: "M3 8.5l3 3 7-7",
  tag: "M2 8.5V2h6.5L14 7.5 8.5 14z",
  lock: "M5 7V5a3 3 0 016 0v2M3.5 7h9v6.5h-9z",
  alerta: "M8 2l6.5 11.5h-13zM8 6.5v3M8 11.5v.01",
  cerrar: "M3.5 3.5l9 9M12.5 3.5l-9 9",
};

function Ico({ d, size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

/* ===== Select con label flotante + opción "crear nuevo" =====
   Emite los mismos nombres que antes: nameId (…_id) y nameNuevo (…_nuevo),
   así que handleChange funciona sin cambios. */
function CampoSelectNuevo({
  label,
  icono,
  nameId,
  nameNuevo,
  options,
  value,
  valueNuevo,
  onChange,
}) {
  const [modoNuevo, setModoNuevo] = useState(false);

  const cambiarModo = () => {
    // limpiar el lado que se abandona (handleChange limpia el opuesto)
    if (modoNuevo) onChange({ target: { name: nameId, value: "" } });
    else onChange({ target: { name: nameNuevo, value: "" } });
    setModoNuevo(!modoNuevo);
  };

  return (
    <div className="ca-campo">
      <div className={`ca-flot ${!modoNuevo && value ? "has-value" : ""}`}>
        {modoNuevo ? (
          <input
            id={nameNuevo}
            type="text"
            name={nameNuevo}
            placeholder=" "
            value={valueNuevo}
            onChange={onChange}
            autoFocus
          />
        ) : (
          <select id={nameId} name={nameId} value={value} onChange={onChange}>
            <option value="" />
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.nombre}
              </option>
            ))}
          </select>
        )}

        <label htmlFor={modoNuevo ? nameNuevo : nameId}>
          {modoNuevo ? `${label} (nuevo)` : label}
        </label>
      </div>

      <button type="button" className="ca-link" onClick={cambiarModo}>
        {modoNuevo ? "← Elegir existente" : "+ Crear nuevo"}
      </button>
    </div>
  );
}

/* ===== Input deshabilitado con label flotante ===== */
function CampoLectura({ label, value }) {
  return (
    <div className="ca-flot is-disabled">
      <input value={value} placeholder=" " disabled readOnly />
      <label>{label}</label>
    </div>
  );
}

/* ===== Pantalla de carga: mismo layout, con efecto shimmer ===== */
function Esqueleto({ onVolver }) {
  return (
    <div className="ca-page" aria-busy="true">
      <div className="ca-top">
        <button type="button" className="ca-volver" onClick={onVolver}>
          <Ico d={ICONOS.volver} /> Volver
        </button>
        <div className="ca-top-texto">
          <h2 className="ca-titulo">Cambio de almacén</h2>
          <p className="ca-subtitulo ca-cargando">
            <span className="ca-spinner ca-spinner--dark" />
            Cargando datos del producto…
          </p>
        </div>
      </div>

      <div className="ca-layout">
        <div className="ca-col">
          <section className="ca-card ca-card--prod">
            <div className="ca-sk" style={{ height: 30, width: "45%" }} />
            <div style={{ display: "flex", gap: 14 }}>
              <div className="ca-sk" style={{ width: 112, height: 112, flexShrink: 0 }} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                <div className="ca-sk" style={{ height: 18 }} />
                <div className="ca-sk" style={{ height: 14, width: "55%" }} />
                <div className="ca-sk" style={{ height: 24, width: "70%" }} />
              </div>
            </div>
          </section>

          <section className="ca-card ca-card--origen">
            <div className="ca-sk" style={{ height: 30, width: "45%" }} />
            <div className="ca-grid ca-grid--2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="ca-sk" style={{ height: 46 }} />
              ))}
            </div>
          </section>
        </div>

        <div className="ca-col">
          <section className="ca-card ca-card--destino">
            <div className="ca-sk" style={{ height: 30, width: "50%" }} />
            <div className="ca-sk" style={{ height: 46 }} />
            <div className="ca-grid ca-grid--2">
              <div className="ca-sk" style={{ height: 46 }} />
              <div className="ca-sk" style={{ height: 46 }} />
            </div>
            <div className="ca-sk" style={{ height: 46 }} />
            <div className="ca-sk" style={{ flex: 1, minHeight: 92 }} />
          </section>
        </div>
      </div>
    </div>
  );
}

export default function CambioAlmacen({
  modoModal = false,
  productoId: productoIdProp,
  stockOrigen: stockOrigenProp,
  onCancelar,
  onGuardado,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const productoId = productoIdProp ?? params.productoId;
  const { apiFlujo, can } = usePermissions();
  const puede = can("stock:modificar_empresa"); // admin_max y admin_logistica

  const stockOrigen = stockOrigenProp ?? location.state?.stockOrigen;

  const [producto, setProducto] = useState(null);
  const [empresas, setEmpresas] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [fabricantes, setFabricantes] = useState([]);

  const [form, setForm] = useState({
    empresa_id: "",
    almacen_origen_id: "",
    fabricante_id: "",
    cantidad_disponible: 0,

    empresa_destino_id: "",
    empresa_destino_nuevo: "",
    almacen_destino_id: "",
    almacen_destino_nuevo: "",
    fabricante_destino_id: "",
    fabricante_destino_nuevo: "",

    cantidad: "",
    observaciones: "",
  });

  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [verImg, setVerImg] = useState(false);

useEffect(() => {
  if (!verImg) return;
  const onKey = (e) => e.key === "Escape" && setVerImg(false);
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}, [verImg]);

  useEffect(() => {
    if (!productoId || !stockOrigen || !apiFlujo) return;

    const cargar = async () => {
      try {
        const [prodRes, empRes, almRes, fabRes] = await Promise.all([
          api.get(`${apiFlujo}/productos/${productoId}`),
          api.get(`${apiFlujo}/empresas`),
          api.get(`${apiFlujo}/almacenes`),
          api.get(`${apiFlujo}/fabricantes`),
        ]);

        setProducto(prodRes.data.producto);
        setEmpresas(empRes.data || []);
        setAlmacenes(almRes.data || []);
        setFabricantes(fabRes.data || []);
      } catch (e) {
        console.error(" Error cargando cambio almacén:", e);
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, [productoId, stockOrigen, apiFlujo]);

  // =========================
  // PRECARGAR ORIGEN
  // =========================
  useEffect(() => {
    if (!stockOrigen || !productoId) return;

    setForm((f) => ({
      ...f,
      empresa_id:
        stockOrigen.empresa_id != null ? String(stockOrigen.empresa_id) : "",
      almacen_origen_id:
        stockOrigen.almacen_id != null ? String(stockOrigen.almacen_id) : "",
      fabricante_id:
        stockOrigen.fabricante_id != null
          ? String(stockOrigen.fabricante_id)
          : "",
      cantidad_disponible: Number(stockOrigen.cantidad),
      cantidad: String(stockOrigen.cantidad),
    }));
  }, [stockOrigen, productoId]);

  // =========================
  // HANDLER UNIVERSAL
  // =========================
  const handleChange = (e) => {
    if (!e?.target?.name) return;
    const { name, value } = e.target;

    setForm((prev) => {
      const f = { ...prev, [name]: value };

      // Si escribe nuevo → limpia id
      if (name.endsWith("_nuevo")) {
        const base = name.replace("_nuevo", "");
        f[`${base}_id`] = "";
      }

      // Si selecciona id → limpia nuevo
      if (name.endsWith("_id")) {
        const base = name.replace("_id", "");
        f[`${base}_nuevo`] = "";
      }

      return f;
    });
  };

  // =========================
  // VALIDACIÓN
  // =========================
  const formValido = useMemo(() => {
    if (!form.empresa_id || !form.almacen_origen_id) return false;
    // SOLO ES OBLIGATORIO EL ALMACÉN DESTINO
    if (!form.almacen_destino_id && !form.almacen_destino_nuevo?.trim())
      return false;

    const cant = Number(form.cantidad);
    if (!Number.isInteger(cant) || cant <= 0) return false;
    if (cant > form.cantidad_disponible) return false;

    return true;
  }, [form]);

  const volver = () => (modoModal ? onCancelar?.() : navigate(-1));

  const setTodo = () =>
    setForm((f) => ({ ...f, cantidad: String(f.cantidad_disponible) }));

  // =========================
  // GUARDAR
  // =========================
  const guardar = async () => {
    if (guardando) return;

    if (!form.empresa_id || !form.almacen_origen_id) {
      setToast({
        type: "error",
        message:
          "No se pudo leer el stock de origen. Vuelve a la tabla de stock e inténtalo de nuevo.",
      });
      return;
    }
    if (!formValido) {
      setToast({
        type: "error",
        message: "Selecciona el almacén destino y una cantidad válida",
      });
      return;
    }

    const payload = {
      producto_id: Number(productoId),

      // ORIGEN
      empresa_id: Number(form.empresa_id),
      almacen_origen_id: Number(form.almacen_origen_id),
      fabricante_id: form.fabricante_id ? Number(form.fabricante_id) : null,

      // DESTINO (solo almacén es obligatorio)
      empresa_destino_id: form.empresa_destino_id
        ? Number(form.empresa_destino_id)
        : null,
      empresa_destino_nuevo: form.empresa_destino_nuevo || null,

      almacen_destino_id: form.almacen_destino_id
        ? Number(form.almacen_destino_id)
        : null,
      almacen_destino_nuevo: form.almacen_destino_nuevo || null,

      fabricante_destino_id: form.fabricante_destino_id
        ? Number(form.fabricante_destino_id)
        : null,
      fabricante_destino_nuevo: form.fabricante_destino_nuevo || null,

      cantidad: Number(form.cantidad),
      observaciones: form.observaciones || null,
    };

    setGuardando(true);
    try {
      await api.post(`${apiFlujo}/cambios-almacen`, payload);
      setToast({ type: "success", message: " Cambio de almacén creado" });
      setTimeout(() => {
        if (modoModal) onGuardado?.();
        else navigate(-1);
      }, 1200);
    } catch (error) {
      console.error(" ERROR BACKEND:", error.response?.data || error);
      setToast({
        type: "error",
        message:
          error.response?.data?.error ||
          error.response?.data?.message ||
          "Error creando cambio",
      });
      setGuardando(false);
    }
  };

  // =========================
  // GUARDAS DE ACCESO
  // =========================
  if (!puede)
    return (
      <div className="ca-page">
        <div className="ca-aviso">
          <span className="ca-aviso-ico ca-aviso-ico--bad">
            <Ico d={ICONOS.lock} size={22} />
          </span>
          <p>No tienes permisos para cambiar almacén.</p>
          <button className="ca-btn ca-btn--secundario" onClick={volver}>
            <Ico d={ICONOS.volver} /> Volver
          </button>
        </div>
      </div>
    );

  if (!stockOrigen)
    return (
      <div className="ca-page">
        <div className="ca-aviso">
          <span className="ca-aviso-ico ca-aviso-ico--warn">
            <Ico d={ICONOS.alerta} size={22} />
          </span>
          <p>Ingresa desde la tabla de Stock Empresa.</p>
          <button className="ca-btn ca-btn--secundario" onClick={volver}>
            <Ico d={ICONOS.volver} /> Volver
          </button>
        </div>
      </div>
    );

  if (loading || !producto) return <Esqueleto onVolver={volver} />;

  const imagen = producto.imagen ? resolveImageUrl(producto.imagen) : ""; 

  return (
    <div className="ca-page">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* ENCABEZADO */}
      {modoModal ? (
        <header className="ca-modal-head">
          <div>
            <h2>Cambio de almacén</h2>
            <p>{producto.codigo_modelo || producto.codigo}</p>
          </div>
          <div className="ca-head-der">
            <span
              className={`ca-chip ${
                Number(producto.stock_total) > 0 ? "ca-chip--ok" : "ca-chip--bad"
              }`}
            >
              Stock total <strong>{producto.stock_total}</strong>
            </span>
            <button
              type="button"
              className="ca-modal-close"
              onClick={volver}
              aria-label="Cerrar"
            >
              <Ico d={ICONOS.cerrar} size={18} />
            </button>
          </div>
        </header>
      ) : (
        <div className="ca-top ca-top--stock">
          <button type="button" className="ca-volver" onClick={volver}>
            <Ico d={ICONOS.volver} /> Volver
          </button>
          <div className="ca-top-texto">
            <h2 className="ca-titulo">Cambio de almacén</h2>
            <p className="ca-subtitulo">
              Mueve stock de este producto hacia otro almacén
            </p>
          </div>
          <span
            className={`ca-chip ca-chip--top ${
              Number(producto.stock_total) > 0 ? "ca-chip--ok" : "ca-chip--bad"
            }`}
          >
            Stock total <strong>{producto.stock_total}</strong>
          </span>
        </div>
      )}

      <div className="ca-layout">
        {/* ===== COLUMNA IZQUIERDA ===== */}
        <div className="ca-col">
          {/* PRODUCTO (compacto) */}
          <section className="ca-card ca-card--prod">
            <div className="ca-card-cab">
              <span className="ca-card-ico">
                <Ico d={ICONOS.caja} />
              </span>
              <div>
                <h4 className="ca-card-titulo">Producto</h4>
                <p className="ca-card-sub">Artículo a trasladar</p>
              </div>
            </div>

            <div className="ca-prod">
              <div
                  className="ca-img"
                  onClick={() => imagen && setVerImg(true)}
                  title={imagen ? "Ampliar imagen" : undefined}
                >
                {imagen ? (
                  <img src={imagen} alt={producto.codigo || "producto"} />
                ) : (
                  <span className="ca-sin-img">Sin imagen</span>
                )}
              </div>

              <div className="ca-prod-info">
                <h3 className="ca-prod-nombre">{producto.descripcion}</h3>
                
                <div className="ca-chips">
                  {producto.categoria_nombre && (
                    <span className="ca-chip">
                      <Ico d={ICONOS.tag} size={13} />
                      {producto.categoria_nombre}
                    </span>
                  )}

                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ===== COLUMNA DERECHA: DESTINO ===== */}
        <div className="ca-col">
                    {/* ORIGEN */}
          <section className="ca-card ca-card--origen">
            <div className="ca-card-cab">
              <span className="ca-card-ico">
                <Ico d={ICONOS.lista} />
              </span>
              <div>
                <h4 className="ca-card-titulo">Stock origen</h4>
                <p className="ca-card-sub">Datos de solo lectura</p>
              </div>
            </div>

            <div className="ca-grid ca-grid--4">
              <CampoLectura
                label="Empresa"
                icono={ICONOS.empresa}
                value={stockOrigen.empresa || ""}
              />
              <CampoLectura
                label="Almacén"
                icono={ICONOS.almacen}
                value={stockOrigen.almacen || ""}
              />
              <CampoLectura
                label="Fabricante"
                icono={ICONOS.fabricante}
                value={stockOrigen.fabricante || "—"}
              />
              <CampoLectura
                label="Disponible"
                icono={ICONOS.caja}
                value={String(form.cantidad_disponible)}
              />
            </div>

          </section>
          <section className="ca-card ca-card--destino">
            <div className="ca-card-cab">
              <span className="ca-card-ico">
                <Ico d={ICONOS.cambio} />
              </span>
              <div>
                <h4 className="ca-card-titulo">Destino del traslado</h4>
                <p className="ca-card-sub">
                  Solo el almacén destino es obligatorio
                </p>
              </div>
            </div>

            <div className="ca-grid ca-grid--2">
              <div className="ca-full">
                <CampoSelectNuevo
                  label="Almacén destino *"
                  icono={ICONOS.almacen}
                  nameId="almacen_destino_id"
                  nameNuevo="almacen_destino_nuevo"
                  options={almacenes}
                  value={form.almacen_destino_id}
                  valueNuevo={form.almacen_destino_nuevo}
                  onChange={handleChange}
                />
              </div>

              <CampoSelectNuevo
                label="Empresa destino"
                icono={ICONOS.empresa}
                nameId="empresa_destino_id"
                nameNuevo="empresa_destino_nuevo"
                options={empresas}
                value={form.empresa_destino_id}
                valueNuevo={form.empresa_destino_nuevo}
                onChange={handleChange}
              />

              <CampoSelectNuevo
                label="Fabricante destino"
                icono={ICONOS.fabricante}
                nameId="fabricante_destino_id"
                nameNuevo="fabricante_destino_nuevo"
                options={fabricantes}
                value={form.fabricante_destino_id}
                valueNuevo={form.fabricante_destino_nuevo}
                onChange={handleChange}
              />
            </div>

            <div className="ca-campo">
              <div className="ca-flot">
                <input
                  id="ca-cantidad"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  name="cantidad"
                  placeholder=" "
                  value={form.cantidad}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "");
                    if (Number(v) > form.cantidad_disponible) return;
                    setForm((f) => ({ ...f, cantidad: v }));
                  }}
                />

                <label htmlFor="ca-cantidad">Cantidad a mover</label>
              </div>
              <div className="ca-hint">
                <span>Disponible: {form.cantidad_disponible}</span>
                <button type="button" className="ca-link" onClick={setTodo}>
                  Mover todo
                </button>
              </div>
            </div>

            <div className="ca-flot ca-flot--area ca-grow">
              <textarea
                id="ca-obs"
                name="observaciones"
                placeholder=" "
                value={form.observaciones}
                onChange={handleChange}
              />
              <label htmlFor="ca-obs">Motivo / Observaciones</label>
            </div>

            <div className="ca-actions">
              <button
                type="button"
                className="ca-btn ca-btn--secundario"
                onClick={volver}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="ca-btn ca-btn--primario"
                onClick={guardar}
                disabled={!formValido || guardando}
              >
                {guardando ? (
                  <span className="ca-spinner" />
                ) : (
                  <>
                    <Ico d={ICONOS.check} /> Crear cambio
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      </div>
            {verImg && imagen && (
        <div className="ca-lb" onClick={() => setVerImg(false)}>
          <div className="ca-lb-box" onClick={(e) => e.stopPropagation()}>
            <img
              className="ca-lb-img"
              src={imagen}
              alt={producto.codigo || "producto"}
            />
            <button
              type="button"
              className="ca-lb-close"
              onClick={() => setVerImg(false)}
              aria-label="Cerrar imagen"
            >
              <Ico d={ICONOS.cerrar} size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}