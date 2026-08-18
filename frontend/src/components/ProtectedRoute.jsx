import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/ui/Skeleton';
import { canAccessAdminPanel } from '../utils/adminRoles';

export default function ProtectedRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  if (!canAccessAdminPanel(user?.role)) return <Navigate to="/admin/login" replace />;
  return children;
}
