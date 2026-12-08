import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles, requiredRole }) {
  const { isAuthenticated, token, role } = useAuth();

  if (!isAuthenticated || !token) {
    return <Navigate to="/" replace />;
  }

  const permittedRoles =
    Array.isArray(allowedRoles) && allowedRoles.length > 0
      ? allowedRoles
      : requiredRole
        ? [requiredRole]
        : null;

  if (permittedRoles && !permittedRoles.includes(role)) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  return children;
}
