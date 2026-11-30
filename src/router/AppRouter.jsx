// src/router/AppRouter.jsx
import React, { useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import HomePublica from "../pages/HomePublica";
import LegalPage from "../pages/LegalPage";
import CookieConsent from "../components/common/CookieConsent";
import ScrollToTop from "../components/common/ScrollToTop";
import Login from "../pages/Login";
import DetalleCursoPublico from "../pages/DetalleCursoPublico";
import CheckoutCurso from "../pages/CheckoutCurso";

//CAMBIOS AQUI
import { useLocation } from "react-router-dom";
import RequirePermission from "../auth/RequirePermission";
import { ROLES_INVENTARIO } from "../auth/permissions";

import AppLayout from "../layouts/AppLayout";
import InventoryDashboard from "../features/dashboard/InventoryDashboard";
import ProductosPage from "../features/productos/ProductosPage";
import ProductoDetalle from "../features/productos/ProductoDetalle";
import CrearProducto from "../features/productos/CrearProducto";
import MovimientosPage from "../features/movimientos/MovimientosPage";
import AprobacionesPage from "../features/movimientos/AprobacionesPage";
import MovimientoEntrada from "../features/movimientos/MovimientoEntrada";
import MovimientoSalida from "../features/movimientos/MovimientoSalida";
import MovimientoSaldoInicial from "../features/movimientos/MovimientoSaldoInicial";
import RechazarMovimiento from "../features/movimientos/RechazarMovimiento";
import CambioAlmacen from "../features/movimientos/CambioAlmacen";
import Reportes from "../features/reportes/Reportes";
import UsuariosAdmin from "../features/usuarios/UsuariosAdmin";

import { AuthContext } from "../context/AuthContext";

const guard = (permiso, element) => (
  <RequirePermission permiso={permiso}>{element}</RequirePermission>
);

// /compras/producto/5?x=1  →  /app/producto/5?x=1  (links viejos siguen funcionando)
function LegacyRedirect({ from }) {
  const { pathname, search } = useLocation();
  return <Navigate to={pathname.replace(from, "/app") + search} replace />;
}

const PrivateRoute = ({ children, roles }) => {
  const { usuario, loading } = useContext(AuthContext);

  if (loading) return <div>Cargando...</div>;
  if (!usuario) return <Navigate to="/login" replace />;

  const rol = String(usuario.rol || "").trim().toUpperCase();
  if (rol !== "ADMIN_MAX" && roles && !roles.includes(rol)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default function AppRouter() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <ScrollToTop />
      <Routes>
        {/* PUBLICAS */}
        <Route path="/" element={<HomePublica />} />
        <Route path="/inicio" element={<HomePublica />} />
        <Route path="/productos" element={<HomePublica />} />
        <Route path="/nosotros" element={<HomePublica />} />
        <Route path="/contacto" element={<HomePublica />} />

        {/* LEGALES */}
        <Route path="/cookies" element={<LegalPage doc="cookies" />} />
        <Route path="/terminos" element={<LegalPage doc="terminos" />} />
        <Route path="/privacidad" element={<LegalPage doc="privacidad" />} />

        <Route path="/login" element={<Login />} />
        <Route path="/curso/:id" element={<DetalleCursoPublico />} />
        <Route path="/checkout/:cursoId" element={<CheckoutCurso />} />

{/* ===== INVENTARIO (todos los roles, una sola interfaz) ===== */}
<Route
  path="/app"
  element={
    <PrivateRoute roles={ROLES_INVENTARIO}>
      <AppLayout />
    </PrivateRoute>
  }
>
  <Route index element={<Navigate to="productos" replace />} />

  <Route path="inventory" element={guard("dashboard:ver", <InventoryDashboard />)} />

  <Route path="productos" element={guard("productos:ver", <ProductosPage />)} />
  <Route path="productos/nuevo" element={guard("productos:crear", <CrearProducto />)} />
  <Route path="producto/:id" element={guard("productos:ver", <ProductoDetalle />)} />

  <Route path="movimientos" element={guard("movimientos:ver", <MovimientosPage />)} />
  <Route path="aprobaciones" element={guard("aprobaciones:ver", <AprobacionesPage />)} />
  <Route path="rechazar/:id"
    element={guard(["movimientos:rechazar_logistica","movimientos:rechazar_final"], <RechazarMovimiento />)} />
  <Route path="cambio-almacen/:productoId"
    element={guard("movimientos:validar_almacen", <CambioAlmacen />)} />
  

  <Route path="movimiento/entrada/:productoId"
    element={guard("movimientos:entrada", <MovimientoEntrada />)} />
  <Route path="movimiento/salida/:productoId"
    element={guard("movimientos:salida", <MovimientoSalida />)} />
  <Route path="movimiento/:tipo/:productoId"
    element={guard("movimientos:saldo_inicial", <MovimientoSaldoInicial />)} />

  <Route path="reportes" element={guard("reportes:ver", <Reportes />)} />
  <Route path="usuarios" element={guard("usuarios:gestionar", <UsuariosAdmin />)} />

  <Route path="*" element={<Navigate to="/app" replace />} />
</Route>

{/* URLs antiguas → nueva interfaz */}
<Route path="/compras/*" element={<LegacyRedirect from="/compras" />} />
<Route path="/ventas/*" element={<LegacyRedirect from="/ventas" />} />
<Route path="/logistica/*" element={<LegacyRedirect from="/logistica" />} />
<Route path="/contabilidad/*" element={<LegacyRedirect from="/contabilidad" />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Aviso y configuración de cookies (se muestra en todas las páginas) */}
      <CookieConsent />
    </BrowserRouter>
  );
}