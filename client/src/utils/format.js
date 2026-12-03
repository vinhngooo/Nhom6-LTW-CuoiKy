// Hàm tiện ích hiển thị dùng cho bảng tin / bình luận.
// Model User của TV2 có thể đặt tên field khác nhau, nên thử lần lượt các tên phổ biến.
export const getDisplayName = (user) => user?.displayName ?? user?.fullName ?? user?.name ?? user?.username ?? 'Người dùng';

export const getInitial = (user) => getDisplayName(user).trim().charAt(0).toUpperCase();

// Ảnh có thể là chuỗi URL hoặc object { url }. Đường dẫn tương đối sẽ được xem là file trong server/uploads.
export const getImageUrl = (image) => {
  const raw = typeof image === 'string' ? image : (image?.url ?? image?.path);
  if (!raw) return null;
  if (/^(https?:)?\/\//.test(raw) || raw.startsWith('/')) return raw;
  return `/uploads/${raw}`;
};

const UNITS = [
  { limit: 60, divisor: 1, label: 'giây' },
  { limit: 3600, divisor: 60, label: 'phút' },
  { limit: 86400, divisor: 3600, label: 'giờ' },
  { limit: 2592000, divisor: 86400, label: 'ngày' },
  { limit: 31536000, divisor: 2592000, label: 'tháng' },
];

export const formatTimeAgo = (date) => {
  const seconds = Math.max(Math.floor((Date.now() - new Date(date).getTime()) / 1000), 0);
  if (seconds < 10) return 'vừa xong';
  const unit = UNITS.find(({ limit }) => seconds < limit);
  if (!unit) return `${Math.floor(seconds / 31536000)} năm trước`;
  return `${Math.floor(seconds / unit.divisor)} ${unit.label} trước`;
};
