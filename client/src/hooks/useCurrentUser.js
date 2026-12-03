// Lấy người dùng đang đăng nhập từ AuthContext của TV2.
// TV2 chưa merge thì import.meta.glob trả về {} và hook trả về "chưa đăng nhập" (không làm vỡ build).
// Khi TV2 có src/contexts/AuthContext.jsx export `useAuth` (trả về { user }) thì tự dùng.
// Nếu TV2 đặt tên khác, chỉ cần sửa dòng `authModule?.useAuth` bên dưới.
const authModules = import.meta.glob('../contexts/AuthContext.jsx', { eager: true });
const authModule = Object.values(authModules)[0];

const useAuthFallback = () => ({ user: null });
const useAuth = authModule?.useAuth ?? useAuthFallback;

const useCurrentUser = () => {
  const { user } = useAuth();
  return {
    user,
    userId: user ? String(user.id ?? user._id) : null,
    isAdmin: user?.role === 'admin',
    isLoggedIn: Boolean(user),
  };
};

export default useCurrentUser;
