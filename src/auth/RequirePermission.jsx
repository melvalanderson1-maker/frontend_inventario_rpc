import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { usePermissions } from "./usePermissions";

export default function RequirePermission({ permiso, children }) {
  const { usuario, loading } = useContext(AuthContext);
  const { can } = usePermissions();

  if (loading) return <div>Cargando...</div>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (!can(permiso)) return <Navigate to="/app/productos" replace />;
  return children;
}