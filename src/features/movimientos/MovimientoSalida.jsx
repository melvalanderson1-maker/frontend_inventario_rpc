import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../../api/axios";
import { resolveImageUrl } from "../../utils/imageUrl";
import Toast from "../ui/Toast";
import { createPortal } from "react-dom";

import "./MovimientoEntradaSalida.css"; 

/* =========================
   CAMPO CON LABEL FLOTANTE
========================= */
function CampoFlotante({ label, children, className = "" }) {
  return (
    <div className={`me-field ${className}`}>
      <label className="me-label">{label}</label>
      {children}
    </div>
  );
}

/* =========================
   SELECT O "CREAR NUEVO"
   (misma lógica que SelectOrInput, con estilos me-*)
========================= */
function CampoSelectNuevo({
  label,
  nameId,
  nameNuevo,
  options = [],
  onChange,
  value = "",
  valueNuevo = "",
  optionValue = "id",
  optionLabel = "nombre",
  disabled = false
}) {
  const [modoInput, setModoInput] = useState(false);

  // Si hay texto en nuevo → forzar modo input
  useEffect(() => {
    if (valueNuevo) setModoInput(true);
  }, [valueNuevo]);

  const cambiarAInput = () => {
    setModoInput(true);
    onChange({ target: { name: nameId, value: "" } });
  };

  const cambiarASelect = () => {
    setModoInput(false);
    onChange({ target: { name: nameNuevo, value: "" } });
  };

  return (
    <div className="me-field">
      <label className="me-label">{label}</label>

      {!modoInput ? (
        <div className="me-select-nuevo">
          <select
            name={nameId}
            value={value || ""}
            onChange={onChange}
            disabled={disabled}
          >
            <option value="">Seleccionar</option>
            {options.map((o, i) => (
              <option key={o[optionValue] ?? i} value={o[optionValue]}>
                {o[optionLabel]}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="me-nuevo-btn"
            onClick={cambiarAInput}
            disabled={disabled}
          >
            + Nuevo
          </button>
        </div>
      ) : (
        <div className="me-select-nuevo">
          <input
            name={nameNuevo}
            value={valueNuevo || ""}
            placeholder={`Nuevo ${label.toLowerCase()}`}
            onChange={onChange}
          />

          <button
            type="button"
            className="me-volver"
            onClick={cambiarASelect}
          >
            ←
          </button>
        </div>
      )}
    </div>
  );
}

export default function MovimientoSalida({
  productoId: productoIdProp,
  productoInicial,
  onGuardarFinal,
  onCancelar
}) {
  const { productoId: productoIdParam } = useParams();
  const productoId = productoIdProp ?? productoIdParam;
  const navigate = useNavigate();

  const cancelar = () => {
    if (onCancelar) onCancelar();
    else navigate(-1);
  };

  const [producto, setProducto] = useState(productoInicial || null);
  const [motivos, setMotivos] = useState([]);
  const [ops, setOps] = useState([]);
  const [stockRows, setStockRows] = useState([]);
  const [preciosHistoricos, setPreciosHistoricos] = useState([]);

  const [form, setForm] = useState({
    empresa_id: "",
    empresa_nueva: "",
    almacen_id: "",
    almacen_nuevo: "",
    fabricante_id: "",
    fabricante_nuevo: "",
    motivo_id: "",
    motivo_nuevo: "",
    op_vinculada: "",
    op_vinculada_nueva: "",
    cantidad: "",
    precio: "",
    observaciones: ""
  });

  const [toast, setToast] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const guardandoRef = useRef(false);

  const empresaEsNueva = !!form.empresa_nueva;
  const almacenEsNuevo = !!form.almacen_nuevo;

  useEffect(() => {
    const cargarTodo = async () => {
      try {
        const [prodRes, stockRes, motivosRes, opsRes] = await Promise.all([
          axios.get(`/api/compras/productos/${productoId}`),
          axios.get(`/api/compras/stock-por-producto/${productoId}`),
          axios.get(`/api/compras/motivos-movimiento?tipo=salida`),
          axios.get(`/api/compras/ops-existentes`)
        ]);

        setProducto(prodRes.data.producto);
        setStockRows(Array.isArray(stockRes.data) ? stockRes.data : []);
        setMotivos(Array.isArray(motivosRes.data) ? motivosRes.data : []);
        setOps(Array.isArray(opsRes.data) ? opsRes.data : []);
      } catch (error) {
        console.error("❌ Error cargando datos salida:", error);
      }
    };

    cargarTodo();
  }, [productoId]);

  /* =========================
     DERIVADOS DE STOCK
  ========================= */
  const empresasDisponibles = [...new Map(
    stockRows.map(r => [r.empresa_id, r])
  ).values()];

  const almacenesDisponibles = form.empresa_id
    ? stockRows.filter(r => String(r.empresa_id) === String(form.empresa_id))
    : [];

  const fabricantesDisponibles =
    form.empresa_id && form.almacen_id
      ? stockRows.filter(
          r =>
            String(r.empresa_id) === String(form.empresa_id) &&
            String(r.almacen_id) === String(form.almacen_id)
        )
      : [];

  const stockSeleccionado =
    form.empresa_id && form.almacen_id
      ? stockRows.find(
          r =>
            String(r.empresa_id) === String(form.empresa_id) &&
            String(r.almacen_id) === String(form.almacen_id) &&
            (
              (!r.fabricante_id && !form.fabricante_id) ||
              String(r.fabricante_id) === String(form.fabricante_id)
            )
        )
      : null;

  /* =========================
     PRECIO AUTOMÁTICO
  ========================= */
  useEffect(() => {
    const cargarPrecios = async () => {
      if (!form.empresa_id || !form.almacen_id) {
        setForm(f => ({ ...f, precio: "" }));
        setPreciosHistoricos([]);
        return;
      }

      try {
        const { data } = await axios.get("/api/compras/precio-stock", {
          params: {
            productoId,
            empresa_id: form.empresa_id,
            almacen_id: form.almacen_id,
            fabricante_id: form.fabricante_id || null
          }
        });

        setPreciosHistoricos(data.historicos || []);

        if (data.precio_actual !== null && data.precio_actual !== undefined) {
          setForm(f => ({ ...f, precio: String(data.precio_actual) }));
        } else {
          setForm(f => ({ ...f, precio: "" }));
        }
      } catch (e) {
        console.error("❌ Error cargando precios:", e);
        setPreciosHistoricos([]);
        setForm(f => ({ ...f, precio: "" }));
      }
    };

    cargarPrecios();
  }, [productoId, form.empresa_id, form.almacen_id, form.fabricante_id]);

  useEffect(() => {
    if (!form.op_vinculada || !preciosHistoricos.length) return;

    const match = preciosHistoricos.find(p => p.op_vinculada === form.op_vinculada);
    if (match) {
      setForm(f => ({ ...f, precio: String(match.precio) }));
    }
  }, [form.op_vinculada, preciosHistoricos]);

  /* =========================
     VALIDACIÓN
  ========================= */
  const tieneValor = (id, nuevo) =>
    Boolean(id) || (nuevo && nuevo.trim().length > 0);

  const validarForm = (form, stockSeleccionado) => {
    if (!tieneValor(form.empresa_id, form.empresa_nueva)) return false;
    if (!tieneValor(form.almacen_id, form.almacen_nuevo)) return false;

    const cant = Number(form.cantidad);
    if (!Number.isInteger(cant) || cant <= 0) return false;

    if (stockSeleccionado && cant > stockSeleccionado.cantidad) return false;

    if (form.precio !== "" && Number(form.precio) < 0) return false;
    if (form.observaciones && form.observaciones.length > 500) return false;

    return true;
  };

  const formValido = validarForm(form, stockSeleccionado);

  /* =========================
     HANDLERS
  ========================= */
  const handleChange = e => {
    const { name, value } = e.target;

    setForm(prev => {
      let f = { ...prev, [name]: value };

      // Si selecciona ID → limpia NUEVO
      if (name.endsWith("_id")) {
        const base = name.replace("_id", "");
        f[`${base}_nuevo`] = "";
      }

      // Si escribe NUEVO → limpia ID
      if (name.endsWith("_nuevo")) {
        const base = name.replace("_nuevo", "");
        f[`${base}_id`] = "";
      }

      // Jerarquía salida
      if (name === "empresa_id" || name === "empresa_nueva") {
        f.almacen_id = "";
        f.almacen_nuevo = "";
        f.fabricante_id = "";
        f.fabricante_nuevo = "";
        f.cantidad = "";
      }

      if (name === "almacen_id" || name === "almacen_nuevo") {
        f.fabricante_id = "";
        f.fabricante_nuevo = "";
        f.cantidad = "";
      }

      if (name === "fabricante_id" || name === "fabricante_nuevo") {
        f.cantidad = "";
      }

      return f;
    });
  };

  /* =========================
     GUARDAR
  ========================= */
  const guardar = async () => {
    if (guardandoRef.current) return;

    if (!formValido) {
      setToast({ type: "error", message: "Completa todos los campos obligatorios correctamente" });
      return;
    }

    guardandoRef.current = true;
    setGuardando(true);

    try {
      const payload = {
        productoId,
        empresa_id: form.empresa_id,
        empresa_nueva: form.empresa_nueva,
        almacen_id: form.almacen_id,
        almacen_nuevo: form.almacen_nuevo,
        fabricante_id: form.fabricante_id,
        fabricante_nuevo: form.fabricante_nuevo,
        motivo_id: form.motivo_id,
        motivo_nuevo: form.motivo_nuevo,
        op_vinculada: form.op_vinculada,
        op_vinculada_nueva: form.op_vinculada_nueva,
        cantidad: form.cantidad,
        precio: form.precio,
        observaciones: form.observaciones
      };

      await axios.post("/api/compras/movimientos/salida", payload);

      setShowConfirm(false);

      setToast({ type: "success", message: "Movimiento de salida registrado correctamente" });

      setTimeout(() => {
        if (onGuardarFinal) onGuardarFinal();
        else navigate(`/app/producto/${productoId}`);
      }, 2000);

    } catch (error) {
      guardandoRef.current = false;
      setGuardando(false);
      setToast({
        type: "error",
        message:
          error.response?.data?.error ||
          error.response?.data?.message ||
          "Ocurrió un error al registrar la salida"
      });
    }
  };

if (!producto) return null;
return createPortal(
  <div
    className="me-overlay salida"
    onMouseDown={e => e.target === e.currentTarget && cancelar()}
  >
    <div className="me-page">
{toast && (
  <Toast
    type={toast.type}
    message={toast.message}
    onClose={() => setToast(null)}
  />
)}

{showConfirm && (
  <div className="mov-modal-backdrop">
    <div className="mov-modal">

    <div className="mov-modal-title">
      <span className="mov-modal-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 17V3M6 9l6-6 6 6M5 21h14" />
        </svg>
      </span>
      <h3>Confirmar salida</h3>
    </div>

      <p>¿Deseas registrar la salida de este producto?</p>

      <ul className="modal-list">
        <li>
          Producto
          <strong>{producto.descripcion}</strong>
        </li>
        <li>
          Código
          <strong>{producto.codigo_modelo || producto.codigo}</strong>
        </li>
        <li>
          Cantidad
          <strong>{form.cantidad} unidades</strong>
        </li>
      </ul>

      <div className="modal-actions">
        <button
          type="button"
          onClick={() => setShowConfirm(false)}
        >
          Cancelar
        </button>

        <button
          type="button"
          className="btn-save"
          onClick={guardar}
          disabled={guardando}
        >
          {guardando ? "Guardando..." : "Confirmar salida"}
        </button>
      </div>
    </div>
  </div>
)}

      <header className="me-modal-head">
        <div>
          <h2>Registrar movimiento salida</h2>
          <p>{producto.codigo_modelo || producto.codigo}</p>
        </div>

        <div className="me-modal-head-right">
          <span className="me-stock-pill">
            Stock <strong>{Number(producto.stock_total) || 0}</strong>
          </span>
          <button
            type="button"
            className="me-modal-close"
            onClick={cancelar}
            aria-label="Cerrar"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </header>

      <div className="me-layout">
        {/* PRODUCTO */}
        <aside className="me-side">
          <div className="me-img">
            {producto.imagen ? (
              <img
                src={resolveImageUrl(producto.imagen)}
                alt=""
                loading="eager"
                decoding="async"
              />
            ) : (
              <span>Sin imagen</span>
            )}
          </div>

          <div className="me-info">
            <h4 className="me-info-desc">{producto.descripcion}</h4>
            <p className="me-info-row">
              Categoría: <strong>{producto.categoria_nombre || "-"}</strong>
            </p>
          </div>
        </aside>

        {/* FORMULARIO */}
        <div className="me-card">
            <div className="me-card-head">
              <span className="me-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 17V3M6 9l6-6 6 6M5 21h14" />
                </svg>
              </span>

              <div>
                <h3>Datos del movimiento salida</h3>
                <p>Registra la salida de stock</p>
              </div>
            </div>

          <div className="me-grid">
            <CampoSelectNuevo
              label="Empresa"
              nameId="empresa_id"
              nameNuevo="empresa_nueva"
              options={empresasDisponibles}
              optionLabel="empresa"
              optionValue="empresa_id"
              value={form.empresa_id}
              valueNuevo={form.empresa_nueva}
              onChange={handleChange}
            />

            <CampoSelectNuevo
              label="OP Vinculada (referencia)"
              nameId="op_vinculada"
              nameNuevo="op_vinculada_nueva"
              options={ops}
              optionLabel="codigo"
              optionValue="codigo"
              value={form.op_vinculada}
              valueNuevo={form.op_vinculada_nueva}
              onChange={handleChange}
            />

            <CampoSelectNuevo
              label="Almacén"
              nameId="almacen_id"
              nameNuevo="almacen_nuevo"
              options={almacenesDisponibles}
              optionLabel="almacen"
              optionValue="almacen_id"
              value={form.almacen_id}
              valueNuevo={form.almacen_nuevo}
              onChange={handleChange}
            />

            <CampoSelectNuevo
              label="Fabricante"
              nameId="fabricante_id"
              nameNuevo="fabricante_nuevo"
              options={fabricantesDisponibles.map(f => ({
                ...f,
                label: `${f.fabricante || "Sin fabricante"} (${f.cantidad}) - S/ ${Number(f.costo_promedio).toFixed(2)}`
              }))}
              optionLabel="label"
              optionValue="fabricante_id"
              value={form.fabricante_id}
              valueNuevo={form.fabricante_nuevo}
              onChange={handleChange}
            />

            <CampoSelectNuevo
              label="Motivo"
              nameId="motivo_id"
              nameNuevo="motivo_nuevo"
              options={motivos}
              optionLabel="nombre"
              optionValue="id"
              value={form.motivo_id}
              valueNuevo={form.motivo_nuevo}
              onChange={handleChange}
            />

            <CampoFlotante label="Cantidad">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                name="cantidad"
                value={form.cantidad}
                disabled={!stockSeleccionado}
                onChange={e => {
                  const v = e.target.value.replace(/\D/g, "");
                  if (!stockSeleccionado) return;
                  if (Number(v) > stockSeleccionado.cantidad) return;
                  setForm({ ...form, cantidad: v });
                }}
              />
            </CampoFlotante>

            {preciosHistoricos.length > 1 && (
              <CampoFlotante label="Precio histórico">
                <select
                  value={form.precio}
                  onChange={e => setForm({ ...form, precio: e.target.value })}
                >
                  <option value="">Seleccionar precio histórico</option>
                  {preciosHistoricos.map((p, i) => (
                    <option key={i} value={p.precio}>
                      {Number(p.precio).toFixed(2)} — {p.tipo_movimiento} —{" "}
                      {new Date(p.created_at).toLocaleDateString()}
                      {p.op_vinculada ? ` — OP ${p.op_vinculada}` : ""}
                    </option>
                  ))}
                </select>
              </CampoFlotante>
            )}

            <CampoFlotante label="Precio unitario">
              <input
                type="number"
                step="0.01"
                min="0"
                name="precio"
                value={form.precio}
                readOnly
                placeholder="Se carga automáticamente"
              />
            </CampoFlotante>

            <CampoFlotante label="Observaciones" className="me-full">
              <textarea
                name="observaciones"
                maxLength={500}
                rows="2"
                value={form.observaciones}
                onChange={handleChange}
              />
              <small
                style={{
                  position: "absolute",
                  right: 14,
                  bottom: 6,
                  fontSize: 11,
                  lineHeight: 1,
                  color: "#7b8aa0",
                  pointerEvents: "none"
                }}
              >
                {form.observaciones.length}/500
              </small>
            </CampoFlotante>
          </div>
        </div>
      </div>

      <div className="me-actions">
        <button className="me-btn" onClick={cancelar}>
          Cancelar
        </button>

        <button
          className="me-btn primary"
          onClick={() => setShowConfirm(true)}
          disabled={!formValido || guardando}
        >
          Registrar Salida
        </button>
      </div>
    </div>
    </div>,
    document.body
  );
}