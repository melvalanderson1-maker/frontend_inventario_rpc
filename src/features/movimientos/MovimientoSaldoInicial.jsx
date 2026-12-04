import React, { useEffect, useState, useMemo, useRef } from "react";
import axios from "../../api/axios";
import { useParams, useNavigate } from "react-router-dom";
import { resolveImageUrl } from "../../utils/imageUrl";

import "./MovimientoSaldoInicial.css";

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

const IconMov = (
  <Svg>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </Svg>
);

function CardHead({ icon, titulo, sub }) {
  return (
    <div className="mov-card-head">
      <div className="mov-card-icon">{icon}</div>
      <div>
        <div className="mov-card-title">{titulo}</div>
        {sub && <div className="mov-card-sub">{sub}</div>}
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
  onChange,
  error
}) {
  const [modoNuevo, setModoNuevo] = useState(Boolean(valueNuevo));

  // Si el valor "nuevo" llega desde fuera (ej. copiar desde variante 1)
  useEffect(() => {
    if (valueNuevo) setModoNuevo(true);
  }, [valueNuevo]);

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
    <div className={`mov-field ${error ? "has-error" : ""}`}>
      <label className="mov-label">{label}</label>

      {!modoNuevo ? (
        <div className="mov-select-nuevo">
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

          <button type="button" className="mov-nuevo-btn" onClick={abrirNuevo}>
            + Nuevo
          </button>
        </div>
      ) : (
        <div className="mov-select-nuevo">
          <input
            type="text"
            maxLength={100}
            autoFocus
            placeholder="Escribe el nuevo valor"
            value={valueNuevo}
            onChange={e => emitir(nameNuevo, e.target.value)}
          />

          <button
            type="button"
            className="mov-volver"
            onClick={volverALista}
            title="Volver a la lista"
          >
            ←
          </button>
        </div>
      )}

      {error && <span className="mov-error">{error}</span>}
    </div>
  );
}

export default function MovimientoSaldoInicial({
  modoEmbedded = false,
  modoModal = false,
  productoId: productoIdProp,
  tipo: tipoProp,
  onGuardarFinal,
  onCancelar,
  onGuardado
}) {
  const params = useParams();
  const navigate = useNavigate();

  const productoIdParam = productoIdProp ?? params.productoId;
  const tipo = tipoProp || params.tipo;

  const [producto, setProducto] = useState(null);
  const [variantes, setVariantes] = useState([]);
  const [varianteActiva, setVarianteActiva] = useState(null);

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [errores, setErrores] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);

  const emptyForm = {
    empresa_id: "",
    empresa_nueva: "",
    almacen_id: "",
    almacen_nuevo: "",
    fabricante_id: "",
    fabricante_nuevo: "",
    motivo_id: "",
    motivo_nuevo: "",
    precio: "",
    cantidad: "",
    observaciones: ""
  };

  /**
   * formsPorVariante = {
   *   [varianteId]: {
   *     data: {...},
   *     listo: boolean,
   *     dirty: boolean
   *   }
   * }
   */
  const [formsPorVariante, setFormsPorVariante] = useState({});
  const [form, setForm] = useState(emptyForm);

  const [empresas, setEmpresas] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [fabricantes, setFabricantes] = useState([]);
  const [motivos, setMotivos] = useState([]);

  const isHydratingRef = useRef(false);
  const guardandoRef = useRef(false);

  /* =====================================================
     CARGA INICIAL
  ===================================================== */
  useEffect(() => {
    Promise.all([
      !modoEmbedded && axios.get(`/api/compras/productos/${productoIdParam}`),
      axios.get("/api/empresas"),
      axios.get("/api/almacenes"),
      axios.get("/api/fabricantes"),
      axios.get(`/api/motivos-movimiento?tipo=${tipo}`)
    ]).then(([p, e, a, f, m]) => {
      if (!modoEmbedded && p) {
        const prod = p.data.producto;
        setProducto(prod);
        setVariantes(prod.variantes || []);

        if (prod.variantes?.length > 0) {
          const primera = prod.variantes[0];
          setVarianteActiva(primera);

          setFormsPorVariante({
            [primera.id]: {
              data: { ...emptyForm },
              listo: false,
              dirty: false
            }
          });

          setForm({ ...emptyForm });
        }
      }

      const arr = d => (Array.isArray(d) ? d : []);
      setEmpresas(arr(e.data));
      setAlmacenes(arr(a.data));
      setFabricantes(arr(f.data));
      setMotivos(arr(m.data));
    }).catch(err => {
      console.error("❌ Error cargando datos del formulario:", err);
      showToast("No se pudieron cargar los datos. Vuelve a iniciar sesión.");
    });
  }, [productoIdParam, tipo, modoEmbedded]);

  /* =====================================================
     HELPERS
  ===================================================== */
  const showToast = (msg, type = "error", ms = 2400) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), ms);
  };

  const productoEnUso = varianteActiva || producto;

  /* =====================================================
     VALIDACIÓN PROFESIONAL
  ===================================================== */
  const validarData = data => {
    const errs = {};

    if (!data.empresa_id && !data.empresa_nueva)
      errs.empresa = "Empresa obligatoria";

    if (!data.almacen_id && !data.almacen_nuevo)
      errs.almacen = "Almacén obligatorio";

    if (!data.motivo_id && !data.motivo_nuevo)
      errs.motivo = "Motivo obligatorio";

    if (!data.cantidad || Number(data.cantidad) <= 0)
      errs.cantidad = "Cantidad debe ser mayor a 0";

    if (data.precio === "" || Number(data.precio) < 0)
      errs.precio = "Precio inválido";

    return errs;
  };

  const esFormValido = data => Object.keys(validarData(data)).length === 0;

  const validarActual = () => {
    const errs = validarData(form);
    setErrores(errs);

    if (Object.keys(errs).length > 0) {
      showToast(" Completa todos los campos obligatorios");
      return false;
    }

    return true;
  };

  /* =====================================================
     CORE DE PERSISTENCIA
  ===================================================== */
  const persistirVariante = (varianteId, updater) => {
    setFormsPorVariante(prev => {
      const actual = prev[varianteId] || {
        data: { ...emptyForm },
        listo: false,
        dirty: false
      };

      const nuevo =
        typeof updater === "function" ? updater(actual) : updater;

      return {
        ...prev,
        [varianteId]: nuevo
      };
    });
  };

  const persistirActual = updater => {
    if (!productoEnUso) return;
    persistirVariante(productoEnUso.id, updater);
  };

  /* =====================================================
     CUANDO CAMBIAS DE VARIANTE
     - Copia de la primera si no existe
     - Nunca se marca listo automáticamente
  ===================================================== */
  const obtenerFormDeVariante = variante => {
    const existente = formsPorVariante[variante.id];
    if (existente) return existente.data;

    const primera = variantes[0];
    const base =
      primera && formsPorVariante[primera.id]
        ? formsPorVariante[primera.id].data
        : emptyForm;

    persistirVariante(variante.id, {
      data: { ...base },
      listo: false,
      dirty: false
    });

    return { ...base };
  };

  /* =====================================================
     INPUT CHANGE
     - Marca dirty
     - Quita estado listo si estaba
  ===================================================== */
  const handleChange = e => {
    const { name, value } = e.target;

    setForm(prev => {
      const nuevo = { ...prev, [name]: value };

      if (!isHydratingRef.current) {
        persistirActual(curr => ({
          ...curr,
          data: nuevo,
          dirty: true,
          listo: false
        }));
      }

      return nuevo;
    });

    setErrores(prev => ({ ...prev, [name]: null }));
  };

  /* =====================================================
     MÉTRICAS
  ===================================================== */
const totalVariantes = variantes.length || 1;

const variantesListas = useMemo(() => {
  return Object.values(formsPorVariante).filter(v => v.listo).length;
}, [formsPorVariante]);

const esProductoSimple = variantes.length === 0;
const esUnaSolaVariante = variantes.length === 1;

const formActualValido = useMemo(() => esFormValido(form), [form]);

const totalListas =
  esProductoSimple || esUnaSolaVariante
    ? formActualValido
      ? 1
      : 0
    : variantesListas;

const totalEsperadas =
  esProductoSimple || esUnaSolaVariante ? 1 : totalVariantes;



  /* =====================================================
     UX
  ===================================================== */
  const copiarDesdePrimera = () => {
    if (!variantes.length) return;

    const base = formsPorVariante[variantes[0].id]?.data || emptyForm;

    isHydratingRef.current = true;
    setForm({ ...base });
    isHydratingRef.current = false;

    persistirActual({
      data: { ...base },
      listo: false,
      dirty: false
    });

    showToast(" Datos copiados desde variante 1", "success", 1400);
  };

  const marcarComoListo = () => {
    if (!validarActual()) return;

    persistirActual(curr => ({
      ...curr,
      listo: true,
      dirty: false
    }));

    showToast(" Variante marcada como lista", "success", 1200);
  };

  const desmarcarListo = () => {
    persistirActual(curr => ({
      ...curr,
      listo: false
    }));

    showToast("↩ Variante marcada como pendiente", "success", 1200);
  };

  /* =====================================================
     GUARDAR
  ===================================================== */
  const confirmarGuardar = () => {
    if (totalListas === 0) {
      showToast("⚠️ No hay variantes listas para guardar");
      return;
    }
    setShowConfirm(true);
  };

const ejecutarGuardado = async () => {
  if (guardandoRef.current) return;
  guardandoRef.current = true;

  try {
    setLoading(true);

    const url =
      tipo === "entrada"
        ? "/api/compras/movimientos/entrada"
        : "/api/compras/movimientos/saldo-inicial";

    if (esProductoSimple || variantes.length === 1) {
      if (!esFormValido(form)) {
        showToast(" Completa todos los campos obligatorios");
        guardandoRef.current = false;
        return;
      }

      const productoId =
        esProductoSimple ? producto.id : variantes[0].id;

      await axios.post(url, {
        productoId,
        ...form
      });
    } else {
      for (const [varianteId, obj] of Object.entries(formsPorVariante)) {
        if (!obj.listo) continue;

        await axios.post(url, {
          productoId: Number(varianteId),
          ...obj.data
        });
      }
    }

    showToast(" Movimientos creados correctamente", "success", 2000);

    setTimeout(() => {
      if (modoModal && onGuardado) onGuardado();
      else navigate(`/app/producto/${productoIdParam}`);
      guardandoRef.current = false;
    }, 1200);
  } catch (e) {
    guardandoRef.current = false;
    showToast(e.response?.data?.error || "Error al guardar movimientos");
  } finally {
    setLoading(false);
    setShowConfirm(false);
  }
};
    


  /* =====================================================
     CAMBIO DE VARIANTE
  ===================================================== */
  const cambiarVariante = v => {
    if (!v) return;

    // Persistir actual antes de salir
    persistirActual(curr => ({
      ...curr,
      data: form
    }));

    const nuevoForm = obtenerFormDeVariante(v);

    setVarianteActiva(v);

    isHydratingRef.current = true;
    setForm({ ...nuevoForm });
    isHydratingRef.current = false;
  };

  /* =====================================================
     ESTADOS UI
  ===================================================== */
  const estadoActual = formsPorVariante[varianteActiva?.id];
  const actualListo = estadoActual?.listo;
  const actualDirty = estadoActual?.dirty;

  /* =====================================================
     UI
  ===================================================== */
  return (
    <div className={`mov-container ${modoEmbedded ? "embedded" : ""} ${modoModal ? "modal" : ""}`}>
      {toast && <div className={`mov-toast ${toast.type}`}>{toast.msg}</div>}

      {/* ================= MODAL CONFIRMACIÓN ================= */}
      {showConfirm && (
        <div className="mov-modal-backdrop">
          <div className="mov-modal">
            <h3>Confirmar movimientos</h3>

            <p>
              Se crearán <strong>{totalListas}</strong> movimientos de{" "}
              <strong>{totalEsperadas}</strong> productos.
            </p>

            {variantes.length > 0 && (
              <ul className="mov-modal-list">
                {variantes.map(v => {
                  const estado = formsPorVariante[v.id]?.listo;
                  return (
                    <li key={v.id}>
                      <span>{v.codigo_modelo}</span>
                      {estado ? (
                        <span className="badge-ok">✔ Lista</span>
                      ) : (
                        <span className="badge-pending">Pendiente</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mov-modal-actions">
              <button type="button" onClick={() => setShowConfirm(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className="mov-btn-primary"
                onClick={ejecutarGuardado}
                disabled={loading || totalListas === 0}
              >
                {loading ? "Guardando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ================= ENCABEZADO DEL MODAL ================= */}
      {modoModal && (
        <header className="mov-modal-head">
          <div>
            <h2>
              {tipo === "entrada"
                ? "Registrar movimiento entrada"
                : "Registrar movimiento saldo inicial"}
            </h2>
            <p>{productoEnUso?.codigo_modelo || producto?.codigo}</p>
          </div>

          <div className="mov-modal-head-right">
            <span className="mov-stock-pill">
              Stock <strong>{Number(productoEnUso?.stock_total) || 0}</strong>
            </span>

            <button
              type="button"
              className="mov-modal-close"
              onClick={() => onCancelar?.()}
              aria-label="Cerrar"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </header>
      )}
      {/* ================= PRODUCTO (IZQUIERDA) ================= */}
      {!modoEmbedded && productoEnUso && (
        <aside className="mov-product">
          <div className="mov-image-box">
            {productoEnUso.imagen ? (
              <img src={resolveImageUrl(productoEnUso.imagen)} alt="" />
            ) : (
              <span className="mov-image-empty">Sin imagen</span>
            )}
          </div>

          <div className="mov-product-info">
            <h3>{producto.descripcion}</h3>
            <p>
              Código: <b>{productoEnUso.codigo_modelo || producto.codigo}</b>
            </p>
            <p>
              Categoría: <b>{producto.categoria_nombre}</b>
            </p>
            <span className="mov-stock">
              Stock actual {productoEnUso.stock_total}
            </span>
          </div>

          {variantes.length > 0 && (
            <div className="mov-variante-block">
              <div className={`mov-field ${errores.variante ? "has-error" : ""}`}>
                <label className="mov-label">Variante *</label>
                <select
                  value={productoEnUso.id}
                  onChange={e => {
                    const v = variantes.find(
                      x => x.id === Number(e.target.value)
                    );
                    cambiarVariante(v);
                  }}
                >
                  {variantes.map(v => {
                    const ok = formsPorVariante[v.id]?.listo;
                    const dirty = formsPorVariante[v.id]?.dirty;
                    return (
                      <option key={v.id} value={v.id}>
                        {v.codigo_modelo} {ok ? "✔" : dirty ? "✏️" : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="mov-variante-stats">
                {variantesListas} / {totalVariantes} listas
              </div>
            </div>
          )}
        </aside>
      )}

      {/* ================= FORMULARIO (DERECHA) ================= */}
      <div className="mov-card">
        <CardHead
          icon={IconMov}
          titulo={
            tipo === "entrada"
              ? "Movimiento de entrada"
              : "Movimiento de saldo inicial"
          }
          sub="Completa los datos del movimiento"
        />

        {variantes.length > 1 && (
          <div className="mov-toolbar">
            <button
              type="button"
              className="mov-btn-soft"
              onClick={copiarDesdePrimera}
            >
              📋 Copiar desde variante 1
            </button>

            <span className="mov-toolbar-indicator">
              Variante actual: <strong>{varianteActiva?.codigo_modelo}</strong>
            </span>

            {actualListo ? (
              <button
                type="button"
                className="mov-btn-warn"
                onClick={desmarcarListo}
              >
                ↩ Marcar como pendiente
              </button>
            ) : (
              <button
                type="button"
                className="mov-btn-ok"
                onClick={marcarComoListo}
              >
                ✔ Marcar como lista
              </button>
            )}
          </div>
        )}

        <div className="mov-grid">
          <CampoSelectNuevo
            key={`empresa-${productoEnUso?.id}`}
            label="Empresa *"
            nameId="empresa_id"
            nameNuevo="empresa_nueva"
            options={empresas}
            value={form.empresa_id}
            valueNuevo={form.empresa_nueva}
            onChange={handleChange}
            error={errores.empresa}
          />

          <CampoSelectNuevo
            key={`almacen-${productoEnUso?.id}`}
            label="Almacén *"
            nameId="almacen_id"
            nameNuevo="almacen_nuevo"
            options={almacenes}
            value={form.almacen_id}
            valueNuevo={form.almacen_nuevo}
            onChange={handleChange}
            error={errores.almacen}
          />

          <CampoSelectNuevo
            key={`fabricante-${productoEnUso?.id}`}
            label="Fabricante"
            nameId="fabricante_id"
            nameNuevo="fabricante_nuevo"
            options={fabricantes}
            value={form.fabricante_id}
            valueNuevo={form.fabricante_nuevo}
            onChange={handleChange}
          />

          <CampoSelectNuevo
            key={`motivo-${productoEnUso?.id}`}
            label="Motivo *"
            nameId="motivo_id"
            nameNuevo="motivo_nuevo"
            options={motivos}
            value={form.motivo_id}
            valueNuevo={form.motivo_nuevo}
            onChange={handleChange}
            error={errores.motivo}
          />

          <div className={`mov-field ${errores.cantidad ? "has-error" : ""}`}>
            <label className="mov-label">Cantidad *</label>
            <input
              type="number"
              name="cantidad"
              min="1"
              value={form.cantidad}
              onChange={handleChange}
            />
            {errores.cantidad && (
              <span className="mov-error">{errores.cantidad}</span>
            )}
          </div>

          <div className={`mov-field ${errores.precio ? "has-error" : ""}`}>
            <label className="mov-label">Costo *</label>
            <input
              type="number"
              name="precio"
              min="0"
              step="0.01"
              value={form.precio}
              onChange={handleChange}
            />
            {errores.precio && (
              <span className="mov-error">{errores.precio}</span>
            )}
          </div>

          <div className="mov-field full">
            <label className="mov-label">Observaciones</label>
            <textarea
              name="observaciones"
              value={form.observaciones}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="mov-actions">
          <button
            type="button"
            onClick={() => {
              if (modoEmbedded || modoModal) onCancelar?.();
              else navigate(-1);
            }}
          >
            Cancelar
          </button>

          <button
            type="button"
            className="mov-btn-primary"
            onClick={confirmarGuardar}
            disabled={loading || totalListas === 0}
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}
