import { usePermissions } from "./usePermissions";

export default function Can({ permiso, children, fallback = null }) {
  const { can } = usePermissions();
  return can(permiso) ? children : fallback;
}