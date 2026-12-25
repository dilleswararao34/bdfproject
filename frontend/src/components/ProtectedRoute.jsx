import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role, redirectTo, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-current border-r-transparent animate-spin opacity-50" />
      </div>
    );
  }

  if (!user || (role && user.role !== role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
}
