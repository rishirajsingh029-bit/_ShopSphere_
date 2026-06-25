import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function ProtectedRoute({ children, roles = [] }) {
  const { user, token } = useSelector((state) => state.auth);

  if (!token) return <Navigate to="/login" replace />;

  if (roles.length && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
