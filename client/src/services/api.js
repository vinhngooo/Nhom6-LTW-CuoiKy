import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
});

export const TOKEN_KEY = 'noma_token';

// Gắn token vào mọi request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Gặp 401 thì xóa token và báo cho AuthContext
api.interceptors.response.use(
  (response) => {
    // Nhận về trang HTML thay cho JSON: request không tới được server (sai địa chỉ API)
    const contentType = String(response.headers?.['content-type'] ?? '');
    if (contentType.includes('text/html')) {
      return Promise.reject(new Error('Không kết nối được máy chủ, vui lòng thử lại sau'));
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
