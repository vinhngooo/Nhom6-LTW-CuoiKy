import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Đang hỏi server token là của ai: chưa quyết định vội
  if (loading) return <p className="p-4">Đang tải...</p>;

  // Chưa đăng nhập: về /login, nhớ trang đang định vào
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  return <Outlet />;
};

export default ProtectedRoute;