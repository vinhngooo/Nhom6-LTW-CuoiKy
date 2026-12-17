// Server trả đường dẫn ảnh upload dạng tương đối "/uploads/...".
// Chạy dev: Vite proxy /uploads sang cổng 5000 nên dùng thẳng được.
// Deploy: client (Vercel) và server (Render) khác domain, phải ghép domain server vào trước.
const API_URL = import.meta.env.VITE_API_URL ?? '/api';
const SERVER_ORIGIN = /^https?:\/\//.test(API_URL) ? new URL(API_URL).origin : '';

// assetUrl('/uploads/avatars/a.jpg') -> 'https://noma-api.onrender.com/uploads/avatars/a.jpg'
// URL đầy đủ, blob:, data: giữ nguyên
export const assetUrl = (path) => {
  if (typeof path !== 'string' || !path.startsWith('/uploads/')) return path;
  return `${SERVER_ORIGIN}${path}`;
};
