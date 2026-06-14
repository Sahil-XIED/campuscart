// campuscart-frontend/src/components/admin/AdminRoute.jsx

import { Navigate } from 'react-router-dom';
import { useAuth }  from '../../context/AuthContext';

/**
 * Protects admin pages at the route level.
 * If user is not logged in → redirect to /login
 * If user is logged in but not admin → redirect to /
 * If user is admin → render children
 */
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-6 h-6 border-2 border-primary-600 border-t-transparent
                        rounded-full animate-spin" />
      </div>
    );
  }

  if (!user)               return <Navigate to="/login"  replace />;
  if (user.role !== 'admin') return <Navigate to="/"     replace />;

  return children;
};

export default AdminRoute;