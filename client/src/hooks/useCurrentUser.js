import { useAuth } from '../contexts/AuthContext';

const useCurrentUser = () => {
  const { user } = useAuth();
  return {
    user,
    userId: user ? String(user.id) : null,
    isAdmin: user?.role === 'admin',
    isLoggedIn: Boolean(user),
  };
};

export default useCurrentUser;
