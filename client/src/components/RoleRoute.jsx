import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Protects routes that require specific role(s)
// roles: array e.g. ['jobSeeker'] or ['admin'] or ['recruiter', 'admin']
export default function RoleRoute({ children, roles }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!roles.includes(user?.role)) {
    // Authenticated but wrong role — redirect home
    return <Navigate to="/" replace />;
  }

  return children;
}