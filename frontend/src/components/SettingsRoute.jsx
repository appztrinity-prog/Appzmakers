import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/ui/Skeleton';
import { canAccessWebsiteSettings } from '../utils/adminRoles';

export default function SettingsRoute({ children }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  if (!canAccessWebsiteSettings(user?.role)) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}
