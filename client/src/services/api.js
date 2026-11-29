import axios from 'axios';

// Mọi lời gọi API dùng chung instance này: api.get('/posts'), api.post('/auth/login', data)...
// TV2 thêm interceptor gắn token và xử lý 401 vào đây.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
});

export default api;
