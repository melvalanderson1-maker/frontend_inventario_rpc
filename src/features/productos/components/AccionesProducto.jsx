import React, { useEffect, useState } from "react";import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import api from "../../../api/api";
import { resolveImageUrl } from "../../../utils/imageUrl";
import EditAndDelete from "./EditAndDelete";
import DeleteProducto from "./DeleteProducto";
import { IconEye, IconEdit, IconTrash } from "./Icons";
import { usePermissions } from "../../../auth/usePermissions";
import "./AccionesProducto.css";


/* ============================================================
   2. MODAL SOLO LECTURA (se usa si no se pasa rutaDetalle)
   ============================================================ */

function VerProducto({ producto, categorias, onCerrar }) {
  const [atributos, setAtributos] = useState([]);

  const categoria =
    categorias?.find((c) => c.id === producto.categoria_id)?.nombre ||
    producto.categoria_nombre ||
    "—";

  useEffect(() => {
    let activo = true;
    api
      .get(`/api/compras/productos/${producto.id}/atributos`)
      .then((res) => activo && setAtributos(res.data?.atributos || []))
      .catch(() => activo && setAtributos([]));
    return () => {
      activo = false;
    };
  }, [producto.id]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onCerrar]);

  return (
    <div className="modal-overlay" onClick={onCerrar}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ver-producto-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onCerrar} aria-label="Cerrar">
          ✕
        </button>

        <h3 id="ver-producto-title">Detalles del producto</h3>

        <div className="imagen-detalle-grid">
          <div className="producto-imagen-modal">
            {producto.imagen ? (
              <img
                src={resolveImageUrl(producto.imagen)}
                alt={producto.codigo || "producto"}
                className="imagen-producto"
              />
            ) : (
              <div className="sin-imagen">Sin imagen</div>
            )}
          </div>

          <div className="producto-detalle-lado">
            <div className="producto-stock-modal">
              Stock total: <strong>{producto.stock_total ?? 0}</strong>
            </div>
            <div className="campo-input">
              <label>Código</label>
              <input value={producto.codigo_modelo || producto.codigo || ""} readOnly />
            </div>
          </div>
        </div>

        <div className="fila-1x3-grid">
          <div className="campo-input">
            <label>Categoría</label>
            <input value={categoria} readOnly />
          </div>
          <div className="campo-input">
            <label>Modelo</label>
            <input value={producto.modelo || ""} readOnly />
          </div>
          <div className="campo-input">
            <label>Marca</label>
            <input value={producto.marca || ""} readOnly />
          </div>
        </div>

        <div className="campo-input descripcion-modal">
          <label>Descripción</label>
          <textarea value={producto.descripcion || ""} readOnly />
        </div>

        {atributos.length > 0 && (
          <div
            className="atributos-grid"
            style={{ gridTemplateColumns: `repeat(${atributos.length > 3 ? 3 : 2}, 1fr)` }}
          >
            {atributos.map((attr, i) => (
              <div key={`${attr.atributo_id || attr.id}-${i}`} className="atributo-input">
                <label>
                  {(attr.atributo_nombre || attr.nombre) +
                    (attr.unidad ? ` (${attr.unidad})` : "")}
                </label>
                <input value={attr.valor || ""} readOnly />
              </div>
            ))}
          </div>
        )}

        <div className="modal-acciones">
          <button className="btn-cancelar" onClick={onCerrar}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   3. COMPONENTE REUTILIZABLE
   Props:
   - producto, categorias, onActualizado
   - rutaDetalle (opcional): si se pasa, "Ver" navega a esa ruta;
     si no, abre el modal de solo lectura.
   ============================================================ */

export default function AccionesProducto({
  producto,
  categorias,
  onActualizado,
  rutaDetalle
}) {
  const [modal, setModal] = useState(null); // "ver" | "editar" | "eliminar" | null
  const { can } = usePermissions();

  const permisos = {
    ver: can("productos:ver"),
    editar: can("productos:editar"),
    eliminar: can("productos:eliminar")
  };

  const cerrar = () => setModal(null);
  const refrescar = () => typeof onActualizado === "function" && onActualizado();

  return (
    <>
      <div className="acciones-producto" role="group" aria-label="Acciones del producto">
        {permisos.ver &&
          (rutaDetalle ? (
            <Link
              to={rutaDetalle}
              className="accion-btn accion-ver"
              title="Ver detalle"
              aria-label="Ver detalle"
            >
              <IconEye />
            </Link>
          ) : (
            <button
              type="button"
              className="accion-btn accion-ver"
              title="Ver producto"
              aria-label="Ver producto"
              onClick={() => setModal("ver")}
            >
              <IconEye />
            </button>
          ))}

        {permisos.editar && (
          <button
            type="button"
            className="accion-btn accion-editar"
            title="Editar producto"
            aria-label="Editar producto"
            onClick={() => setModal("editar")}
          >
            <IconEdit />
          </button>
        )}

        {permisos.eliminar && (
          <button
            type="button"
            className="accion-btn accion-eliminar"
            title="Eliminar producto"
            aria-label="Eliminar producto"
            onClick={() => setModal("eliminar")}
          >
            <IconTrash />
          </button>
        )}
      </div>

      {/* Los modales se montan solo al abrir y se pintan en <body> (portal),
          así ningún estilo de la tarjeta los deforma. */}
      {modal &&
        createPortal(
          <div className="ap-portal">
            {false && modal === "ver" && (
              <VerProducto producto={producto} categorias={categorias} onCerrar={cerrar} />
            )}

            {/* Editores: modal "editar". Solo lectura: modal "ver" (misma vista, sin guardar) */}
            {((permisos.editar && modal === "editar") ||
              (!permisos.editar && modal === "ver")) && (
              <EditAndDelete
                producto={producto}
                categorias={categorias}
                abierto
                soloLectura={!permisos.editar}
                onCerrar={cerrar}
                onActualizado={refrescar}
              />
            )}

            {permisos.eliminar && modal === "eliminar" && (
              <DeleteProducto
                producto={producto}
                abierto
                onCerrar={cerrar}
                onEliminado={refrescar}
              />
            )}
          </div>,
          document.body
        )}
    </>
  );
}