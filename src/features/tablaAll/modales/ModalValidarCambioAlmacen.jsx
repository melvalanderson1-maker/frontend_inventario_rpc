import React, { useEffect, useState, useMemo } from "react";
import api from "../../../api/api";
import SelectOrInput from "../../../shared/components/SelectOrInput";
import Toast from "../../ui/Toast";
import "./ModalValidarCambioAlmacen.css";

export default function ModalValidarCambioAlmacen({ cambio, onClose, onSuccess }) {
  const [loading, setLoading] = useState(true);
  const [empresas, setEmpresas] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [fabricantes, setFabricantes] = useState([]);
  const [toast, setToast] = useState(null);
  const [procesando, setProcesando] = useState(false);
    const [opsLote, setOpsLote] = useState([]);
  const [opElegida, setOpElegida] = useState("");

  const [form, setForm] = useState({
    empresa_origen_id: "",
    almacen_origen_id: "",
    fabricante_origen_id: "",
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

  const [origenNombres, setOrigenNombres] = useState({ empresa: "", almacen: "", fabricante: "" });
  const [destinoNombres, setDestinoNombres] = useState({ empresa: "", almacen: "", fabricante: "" });

  // ==========================
  // Cargar datos logística
  // ==========================
  useEffect(() => {
    const cargar = async () => {
      try {
        const [empRes, almRes, fabRes] = await Promise.all([
          api.get("/api/logistica/empresas"),
          api.get("/api/logistica/almacenes"),
          api.get("/api/logistica/fabricantes"),
        ]);
        setEmpresas(empRes.data || []);
        setAlmacenes(almRes.data || []);
        setFabricantes(fabRes.data || []);
      } catch (e) {
        console.error("❌ Error cargando datos logística:", e);
        setToast({ type: "error", message: "Error cargando datos de logística" });
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

    // ==========================
  // OPs del lote de origen
  // ==========================
  useEffect(() => {
    if (!cambio?.id) return;

    api
      .get("/api/logistica/ops-stock", {
        params: {
          productoId: cambio.producto_id,
          empresaId: cambio.empresa_origen_id,
          almacenId: cambio.almacen_origen_id,
          fabricanteId: cambio.fabricante_origen_id ?? "",
        },
      })
      .then((res) => {
        const lista = res.data || [];
        setOpsLote(lista);
        setOpElegida(lista.length ? lista[0].op : "");
      })
      .catch((e) => {
        console.error("❌ Error cargando OPs del lote:", e);
        setOpsLote([]);
      });
  }, [cambio]);

  // ==========================
  // Precargar cambio y nombres
  // ==========================
  useEffect(() => {
    if (!cambio?.id || !empresas.length || !almacenes.length || !fabricantes.length) return;

    const empresaOrigen = empresas.find(e => e.id === cambio.empresa_origen_id);
    const almacenOrigen = almacenes.find(a => a.id === cambio.almacen_origen_id);
    const fabricanteOrigen = fabricantes.find(f => f.id === cambio.fabricante_origen_id);

    const empresaDestino = empresas.find(e => e.id === cambio.empresa_destino_id);
    const almacenDestino = almacenes.find(a => a.id === cambio.almacen_destino_id);
    const fabricanteDestino = fabricantes.find(f => f.id === cambio.fabricante_destino_id);

    setForm({
    empresa_origen_id: String(cambio.empresa_origen_id || ""),
    almacen_origen_id: String(cambio.almacen_origen_id || ""),
    fabricante_origen_id: String(cambio.fabricante_origen_id || ""),
    cantidad_disponible: cambio.cantidad_disponible || 0,
    cantidad: String(cambio.cantidad || ""),

    //  IDs de destino correctos según tu backend
    empresa_destino_id: cambio.empresa_id ? String(cambio.empresa_id) : "",
    almacen_destino_id: String(cambio.almacen_destino_id || ""),
    fabricante_destino_id: cambio.fabricante_id ? String(cambio.fabricante_id) : "",

    empresa_destino_nuevo: "",
    almacen_destino_nuevo: "",
    fabricante_destino_nuevo: "",
    observaciones: cambio.observaciones || "",
    });

    setOrigenNombres({
      empresa: empresaOrigen?.nombre || "",
      almacen: almacenOrigen?.nombre || "",
      fabricante: fabricanteOrigen?.nombre || "—",
    });

    setDestinoNombres({
    empresa: cambio.empresa_destino || "", // nombre traído desde ed.nombre
    almacen: cambio.almacen_destino || "",
    fabricante: cambio.fabricante_destino || "—", // nombre traído desde fd.nombre
    });
  }, [cambio, empresas, almacenes, fabricantes]);

  // ==========================
  // Handler universal
  // ==========================
  const handleChange = (e) => {
    if (!e?.target?.name) return;
    const { name, value } = e.target;
    setForm(prev => {
      const f = { ...prev, [name]: value };
      if (name.endsWith("_nuevo")) f[name.replace("_nuevo", "_id")] = "";
      if (name.endsWith("_id")) f[name.replace("_id", "_nuevo")] = "";
      return f;
    });
  };

  // ==========================
  // Validación formulario
  // ==========================
  const formValido = useMemo(() => {
    if (!form.almacen_destino_id && !form.almacen_destino_nuevo?.trim()) return false;
    const cant = Number(form.cantidad);
    if (!Number.isInteger(cant) || cant <= 0) return false;
    if (cant > form.cantidad_disponible) return false;
    return true;
  }, [form]);

  // ==========================
  // Guardar cambio
  // ==========================
  const guardar = async () => {
    if (procesando) return;

    if (!formValido) {
      setToast({ type: "error", message: "Formulario incompleto o cantidad inválida" });
      return;
    }

    const payload = {
      empresa_destino_id: form.empresa_destino_id
        ? Number(form.empresa_destino_id)
        : null,
      almacen_destino_id: form.almacen_destino_id
        ? Number(form.almacen_destino_id)
        : null,
      fabricante_destino_id: form.fabricante_destino_id
        ? Number(form.fabricante_destino_id)
        : null,
      cantidad: Number(form.cantidad),
      observaciones: form.observaciones || null,
      op_vinculada: opElegida.trim() || null,
    };

    try {
      setProcesando(true);
      await api.post(
        `/api/logistica/cambios-almacen/${cambio.id}/validar-con-edicion`,
        payload
      );

      setToast({ type: "success", message: " Cambio validado correctamente" });

      setTimeout(() => {
        onSuccess?.();
        onClose?.();
      }, 1200);
    } catch (error) {
      console.error("❌ ERROR BACKEND:", error.response?.data || error);
      setToast({
        type: "error",
        message: error.response?.data?.error || "Error validando cambio",
      });
      setProcesando(false);
    }
  };


  if (!cambio || loading) return <div style={{ padding: 20 }}>Cargando...</div>;

  return (
    <div className="pv-overlay">
      <div className="pv-card">
        {/* CABECERA */}
        <div className="pv-header">
          <h3 className="pv-title">Validar cambio de almacén</h3>
          <span className="pv-badge">Pendiente de validación</span>
        </div>

        {/* CUERPO */}
        <div className="pv-body">
          <div className="pv-columns">
            {/* ORIGEN (solo lectura) */}
            <div className="pv-section pv-section-origen">
              <h4 className="pv-section-title">Origen</h4>
              <div className="pv-grid">
                <div className="pv-field pv-field-full">
                  <label className="pv-label">Producto</label>
                  <input
                    className="pv-input"
                    value={cambio.producto || cambio.codigo_producto || "-"}
                    disabled
                  />
                </div>
                <div className="pv-field">
                  <label className="pv-label">Empresa</label>
                  <input className="pv-input" value={cambio.empresa_origen || "-"} disabled />
                </div>
                <div className="pv-field">
                  <label className="pv-label">Almacén</label>
                  <input className="pv-input" value={cambio.almacen_origen || "-"} disabled />
                </div>
                <div className="pv-field">
                  <label className="pv-label">Fabricante</label>
                  <input className="pv-input" value={cambio.fabricante_origen || "-"} disabled />
                </div>
                <div className="pv-field">
                  <label className="pv-label">Stock disponible</label>
                  <input className="pv-input" value={cambio.cantidad_disponible ?? "-"} disabled />
                </div>
                <div className="pv-field pv-field-full">
                  <label className="pv-label">OP del lote (se aplica a salida y entrada)</label>
                  <input
                    className="pv-input"
                    list="ops-lote"
                    value={opElegida}
                    onChange={(e) => setOpElegida(e.target.value)}
                    placeholder={
                      opsLote.length
                        ? "Elige o escribe otra OP"
                        : "Sin OP en el lote; escribe una si aplica"
                    }
                  />
                  <datalist id="ops-lote">
                    {opsLote.map((o) => (
                      <option key={o.op} value={o.op} />
                    ))}
                  </datalist>
                </div>
              </div>
            </div>

            {/* DESTINO (editable) */}
            <div className="pv-section pv-section-destino">
              <h4 className="pv-section-title">Destino</h4>
              <div className="pv-grid">
                <div className="pv-field">
                  <SelectOrInput
                    label="Empresa"
                    nameId="empresa_destino_id"
                    nameNuevo="empresa_destino_nuevo"
                    options={empresas}
                    optionLabel="nombre"
                    optionValue="id"
                    value={form.empresa_destino_id}
                    valueNuevo={form.empresa_destino_nuevo}
                    onChange={handleChange}
                  />
                </div>

                <div className="pv-field">
                  <SelectOrInput
                    label="Almacén *"
                    nameId="almacen_destino_id"
                    nameNuevo="almacen_destino_nuevo"
                    options={almacenes}
                    optionLabel="nombre"
                    optionValue="id"
                    value={form.almacen_destino_id}
                    valueNuevo={form.almacen_destino_nuevo}
                    onChange={handleChange}
                  />
                </div>

                <div className="pv-field">
                  <SelectOrInput
                    label="Fabricante"
                    nameId="fabricante_destino_id"
                    nameNuevo="fabricante_destino_nuevo"
                    options={fabricantes}
                    optionLabel="nombre"
                    optionValue="id"
                    value={form.fabricante_destino_id}
                    valueNuevo={form.fabricante_destino_nuevo}
                    onChange={handleChange}
                  />
                </div>

                <div className="pv-field">
                  <label className="pv-label">Cantidad</label>
                  <input
                    className="pv-input pv-qty"
                    type="text"
                    inputMode="numeric"
                    name="cantidad"
                    value={form.cantidad}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "");
                      if (Number(v) > form.cantidad_disponible) return;
                      setForm((f) => ({ ...f, cantidad: v }));
                    }}
                  />
                  <small className="pv-hint">
                    Máximo: {form.cantidad_disponible}
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* OBSERVACIONES (ancho completo, abajo) */}
          <div className="pv-field pv-obs">
            <label className="pv-label">Observaciones</label>
            <textarea
              className="pv-textarea"
              name="observaciones"
              rows={3}
              value={form.observaciones}
              onChange={handleChange}
              placeholder="Motivo u observaciones del cambio..."
            />
          </div>
        </div>

        {/* PIE */}
        <div className="pv-actions">
          <button className="pv-btn pv-btn-cancel" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="pv-btn pv-btn-ok"
            onClick={guardar}
            disabled={procesando || !formValido}
          >
            {procesando ? "Procesando..." : "Validar cambio"}
          </button>
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
