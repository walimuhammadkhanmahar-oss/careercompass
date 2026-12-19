import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function UserProtectedRoute({ children }) {
  const { isAuthenticated, isAdmin, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-semibold text-brand-900">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-900 border-t-transparent" />
          <span>Checking your session…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
}
