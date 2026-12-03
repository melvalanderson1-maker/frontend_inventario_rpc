import React, { useEffect, useState, useRef } from "react";
import api from "../../../api/api";
import { resolveImageUrl } from "../../../utils/imageUrl";

import "./EditAndDelete.css";
import { createPortal } from "react-dom";

export default function EditAndDelete({
  producto,
  categorias,
  abierto,
  onCerrar,
  onActualizado,
  soloLectura = false
}) {
  const [form, setForm] = useState({
    codigo: "",
    modelo: "",
    marca: "",
    descripcion: "",
    categoria_id: "",
    atributos: {}
  });
  const [atributosCategoria, setAtributosCategoria] = useState([]);
  const [idsConValor, setIdsConValor] = useState(new Set());
  const [codigoValido, setCodigoValido] = useState(true);
  const [verificandoCodigo, setVerificandoCodigo] = useState(false);

  const categoriaActual =
    categorias?.find(cat => cat.id === form.categoria_id)?.nombre || "";

  const [nuevaImagen, setNuevaImagen] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const inputFileRef = useRef(null);
  const [guardando, setGuardando] = useState(false);
  const [toast, setToast] = useState(null); // { tipo: "ok" | "error", texto: string }

  useEffect(() => {
    if (!producto) return;
    setForm({
      codigo: producto.codigo || "",
      modelo: producto.modelo || "",
      marca: producto.marca || "",
      descripcion: producto.descripcion || "",
      categoria_id: producto.categoria_id || "",
      atributos: {}
    });
    setCodigoValido(true);
  }, [producto]);

  useEffect(() => {
    if (!producto?.categoria_id) return;

    api
      .get(`/api/compras/productos/${producto.id}/atributos`)
      .then(res => {
        const atributosProd = res.data.atributos || [];
        if (atributosProd.length > 0) {
          const valores = {};
          const conValor = new Set();
          atributosProd.forEach(attr => {
            valores[attr.atributo_id] = attr.valor || "";
            if (String(attr.valor || "").trim() !== "") {
              conValor.add(String(attr.atributo_id));
            }
          });
          setAtributosCategoria(atributosProd);
          setIdsConValor(conValor);
          setForm(f => ({ ...f, atributos: valores }));
        } else {
          api
            .get(`/api/atributos?categoria=${producto.categoria_id}`)
            .then(res2 => {
              const atributosCat = res2.data || [];
              const valores = {};
              atributosCat.forEach(attr => (valores[attr.id] = ""));
              setAtributosCategoria(atributosCat);
              setIdsConValor(new Set());
              setForm(f => ({ ...f, atributos: valores }));
            });
        }
      })
      .catch(() => {});
  }, [producto]);

  useEffect(() => {
    if (!producto || soloLectura) return;
    const timer = setTimeout(() => {
      const codigoTrim = form.codigo.trim();
      if (!codigoTrim) {
        setCodigoValido(true);
        return;
      }
      setVerificandoCodigo(true);
      api
        .get(
          `/api/compras/productos/existe-codigoparaEditar/${encodeURIComponent(codigoTrim)}`
        )
        .then(res => {
          const existente = res.data.producto;
          setCodigoValido(!existente || existente.id === producto.id);
        })
        .catch(() => setCodigoValido(false))
        .finally(() => setVerificandoCodigo(false));
    }, 500);
    return () => clearTimeout(timer);
  }, [form.codigo, producto, soloLectura]);

  useEffect(() => {
    if (!abierto) return;
    setNuevaImagen(null);
    if (inputFileRef.current) inputFileRef.current.value = "";
  }, [abierto, producto]);

  // Preview de la imagen nueva (con limpieza de memoria)
  useEffect(() => {
    if (!nuevaImagen) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(nuevaImagen);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [nuevaImagen]);

  if (!abierto || !producto) return null;

  const limpiarImagen = () => {
    setNuevaImagen(null);
    if (inputFileRef.current) inputFileRef.current.value = "";
  };

  const guardarCambios = async () => {
    if (soloLectura || !codigoValido || guardando) return;

    setGuardando(true);
    setToast(null);

    try {
      const formData = new FormData();
      formData.append("codigo", form.codigo.trim());
      formData.append("modelo", form.modelo.trim());
      formData.append("marca", form.marca.trim());
      formData.append("descripcion", form.descripcion.trim());
      formData.append("atributos", JSON.stringify(form.atributos));

      if (nuevaImagen) formData.append("imagen_producto", nuevaImagen);

      await api.put(`/api/compras/productos/${producto.id}`, formData);

      setToast({ tipo: "ok", texto: "Producto actualizado correctamente" });
      onActualizado();

      setTimeout(() => {
        limpiarImagen();
        onCerrar();
        setToast(null);
      }, 1500);
    } catch (err) {
      setToast({ tipo: "error", texto: "Error al actualizar el producto" });
    } finally {
      setGuardando(false);
    }
  };

  const onChangeImagen = e => {
    if (e.target.files && e.target.files[0]) setNuevaImagen(e.target.files[0]);
  };

  const cerrar = () => {
    limpiarImagen();
    onCerrar();
  };

  // En solo lectura se ocultan los campos vacíos
  const mostrar = valor => !soloLectura || String(valor || "").trim() !== "";

  const atributosVisibles = atributosCategoria.filter(attr => {
    const id = attr.atributo_id || attr.id;
    const nombre = attr.atributo_nombre || attr.nombre;
    if (!nombre || !String(nombre).trim()) return false;
    return idsConValor.has(String(id));
  });

  let estadoCodigo = null;
  if (!soloLectura && form.codigo.trim()) {
    if (verificandoCodigo) estadoCodigo = { tipo: "pend", texto: "Verificando" };
    else if (!codigoValido) estadoCodigo = { tipo: "error", texto: "Ya existe" };
    else estadoCodigo = { tipo: "ok", texto: "Disponible" };
  }

  const imagenMostrada = previewUrl
    ? previewUrl
    : producto.imagen
    ? resolveImageUrl(producto.imagen)
    : "";

  return createPortal(
    <div className="ep-overlay">
      {toast && (
        <div className={`ep-toast ep-toast--${toast.tipo}`} role="status">
          {toast.texto}
        </div>
      )}

      <div
        className={`ep-modal ${atributosVisibles.length === 0 ? "ep-modal--solo" : ""}`}
        role="dialog"
        aria-modal="true"
      >
        {guardando && (
          <div className="ep-loading">
            <div className="ep-spinner-grande"></div>
            <p>Guardando cambios...</p>
          </div>
        )}

        {/* CABECERA */}
        <header className="ep-header">
          <div className="ep-header-texto">
            <h3 className="ep-titulo">
              {soloLectura ? "Detalles del producto" : "Editar producto"}
            </h3>
            {producto.codigo && (
              <span className="ep-subtitulo">{producto.codigo}</span>
            )}
          </div>

          <div className="ep-header-der">
            <span className="ep-stock-chip">
              Stock <strong>{producto.stock_total}</strong>
            </span>

          <button
            type="button"
            className="ep-cerrar"
            onClick={cerrar}
            aria-label="Cerrar"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M3 3l10 10M13 3L3 13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
          </div>
        </header>

        {/* CUERPO CON SCROLL */}
        <div className="ep-cuerpo">
          <fieldset disabled={soloLectura} className="ep-fieldset">
            <div
              className={`ep-layout ${atributosVisibles.length === 0 ? "ep-layout--solo" : ""}`}
            >
              {/* TARJETA IZQUIERDA: DATOS */}
              <section className="ep-card">
                <div className="ep-card-cab">
                  <span className="ep-card-ico">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M8 1.5l5.5 3v6.5L8 14.5 2.5 11V4.5L8 1.5zM2.5 4.5L8 7.5l5.5-3M8 7.5v7"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <div>
                    <h4 className="ep-card-titulo">Datos del producto</h4>
                    <p className="ep-card-sub">Identificación e información general</p>
                  </div>
                </div>

                <div className="ep-hero">
                  {/* Imagen + selector debajo */}
                  <div className="ep-imagen-bloque">
                    <div className="ep-imagen">
                      {imagenMostrada ? (
                        <img
                          src={imagenMostrada}
                          alt={producto?.codigo || "producto"}
                          className="ep-imagen-img"
                        />
                      ) : (
                        <div className="ep-sin-imagen">Sin imagen</div>
                      )}
                    </div>

                    {!soloLectura && (
                      <div className="ep-archivo">
                        <input
                          id="ep-file"
                          type="file"
                          accept="image/*"
                          onChange={onChangeImagen}
                          ref={inputFileRef}
                          className="ep-file-input"
                        />
                        <label htmlFor="ep-file" className="ep-btn ep-btn--suave">
                          {nuevaImagen ? "Cambiar imagen" : "Seleccionar imagen"}
                        </label>
                        {nuevaImagen && (
                          <button
                            type="button"
                            className="ep-btn ep-btn--peligro"
                            onClick={limpiarImagen}
                          >
                            Anular cambio
                          </button>
                        )}
                        <span className="ep-archivo-nombre">
                          {nuevaImagen ? nuevaImagen.name : "Ningún archivo"}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Código + estado, categoría, modelo y marca */}
                  <div className="ep-hero-lado">
                    <div className="ep-codigo-fila">
                      <div className="ep-flot">
                        <input
                          id="ep-codigo"
                          type="text"
                          placeholder=" "
                          value={form.codigo}
                          onChange={e => setForm({ ...form, codigo: e.target.value })}
                          className={!codigoValido ? "ep-input-error" : ""}
                        />
                        <label htmlFor="ep-codigo">Código</label>
                      </div>
                      {estadoCodigo && (
                        <span className={`ep-estado ep-estado--${estadoCodigo.tipo}`}>
                          {estadoCodigo.texto}
                        </span>
                      )}
                    </div>

                    {mostrar(categoriaActual) && (
                      <div className="ep-flot">
                        <input
                          id="ep-categoria"
                          type="text"
                          placeholder=" "
                          value={categoriaActual}
                          disabled
                        />
                        <label htmlFor="ep-categoria">Categoría</label>
                      </div>
                    )}

                    {(mostrar(form.modelo) || mostrar(form.marca)) && (
                      <div className="ep-grid ep-grid--2">
                        {mostrar(form.modelo) && (
                          <div className="ep-flot">
                            <input
                              id="ep-modelo"
                              type="text"
                              placeholder=" "
                              value={form.modelo}
                              onChange={e => setForm({ ...form, modelo: e.target.value })}
                            />
                            <label htmlFor="ep-modelo">Modelo</label>
                          </div>
                        )}
                        {mostrar(form.marca) && (
                          <div className="ep-flot">
                            <input
                              id="ep-marca"
                              type="text"
                              placeholder=" "
                              value={form.marca}
                              onChange={e => setForm({ ...form, marca: e.target.value })}
                            />
                            <label htmlFor="ep-marca">Marca</label>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {mostrar(form.descripcion) && (
                  <div className="ep-flot ep-flot--area">
                    <textarea
                      id="ep-desc"
                      placeholder=" "
                      maxLength={1000}
                      value={form.descripcion}
                      onChange={e => setForm({ ...form, descripcion: e.target.value })}
                    />
                    <label htmlFor="ep-desc">Descripción</label>
                  </div>
                )}
              </section>

              {/* TARJETA DERECHA: ATRIBUTOS (solo si hay con valor) */}
              {atributosVisibles.length > 0 && (
                <section className="ep-card">
                  <div className="ep-card-cab">
                    <span className="ep-card-ico ep-card-ico--attr">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path
                          d="M2 4h12M2 8h12M2 12h8"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <div>
                      <h4 className="ep-card-titulo">Atributos</h4>
                      <p className="ep-card-sub">Características registradas del producto</p>
                    </div>
                  </div>

                  <div className="ep-grid ep-grid--attr">
                    {atributosVisibles.map((attr, index) => {
                      const id = attr.atributo_id || attr.id;
                      const nombre = attr.atributo_nombre || attr.nombre;
                      const unidad = attr.unidad || "";
                      return (
                        <div key={`attr-${id}-${index}`} className="ep-flot">
                          <input
                            id={`ep-attr-${id}`}
                            type="text"
                            placeholder=" "
                            value={form.atributos[id] || ""}
                            onChange={e =>
                              setForm({
                                ...form,
                                atributos: { ...form.atributos, [id]: e.target.value }
                              })
                            }
                          />
                          <label htmlFor={`ep-attr-${id}`}>
                            {unidad ? `${nombre} (${unidad})` : nombre}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          </fieldset>
        </div>

        {/* PIE FIJO */}
        <footer className="ep-footer">
          <button type="button" className="ep-btn ep-btn--secundario" onClick={cerrar}>
            {soloLectura ? "Cerrar" : "Cancelar"}
          </button>
          {!soloLectura && (
            <button
              type="button"
              className="ep-btn ep-btn--primario"
              onClick={guardarCambios}
              disabled={!codigoValido || guardando}
            >
              {guardando ? <span className="ep-spinner"></span> : "Guardar cambios"}
            </button>
          )}
        </footer>
      </div>
    </div>,
    document.body
  );
}