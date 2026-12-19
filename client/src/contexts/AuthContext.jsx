import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { TOKEN_KEY } from '../services/api';

//tv2

const AuthContext = createContext(null);

// Render bản miễn phí ngủ sau 15 phút, khởi động lại mất khoảng 30-60 giây
const ME_MAX_ATTEMPTS = 6;
const ME_RETRY_DELAY = 5000;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // true trong lúc đang hỏi server "token này của ai?"
  const [loading, setLoading] = useState(true);

   // Mở lại trang: nếu còn token thì lấy lại thông tin user
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let retryTimer;

    // Chỉ xoá token khi server trả 401 (token sai, hết hạn, tài khoản bị khoá).
    // Lỗi khác (502 khi server Render đang khởi động, mất mạng) thì giữ token và thử lại vài lần,
    // để người dùng không bị đăng xuất oan.
    const loadMe = async (attempt = 1) => {
      try {
        const res = await api.get('/auth/me');
        if (cancelled) return;
        setUser(res.data.user);
        setLoading(false);
      } catch (err) {
        if (cancelled) return;
        if (err.response?.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
          setLoading(false);
        } else if (attempt < ME_MAX_ATTEMPTS) {
          retryTimer = setTimeout(() => loadMe(attempt + 1), ME_RETRY_DELAY);
        } else {
          setLoading(false);
        }
      }
    };

    loadMe();
    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, []);

  // Interceptor báo 401 thì đăng xuất
  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const saveSession = ({ token, user: nextUser }) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(nextUser);
  };

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    saveSession(res.data);
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    saveSession(res.data);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  // TV1: cập nhật user sau khi sửa hồ sơ / đổi ảnh đại diện
  const updateUser = useCallback((nextUser) => setUser(nextUser), []);

  const value = { user, loading, login, register, logout, updateUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth phải được dùng bên trong AuthProvider');
  return context;
};