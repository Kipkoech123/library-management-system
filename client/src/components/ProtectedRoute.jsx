import { Navigate, useLocation } from 'react-router-dom';
import { getRole } from '../api.js';

export default function ProtectedRoute({ children, role }) {
  const token = localStorage.getItem('token');
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Only hides the page. The real protection is on the server.
  if (role && getRole() !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}
