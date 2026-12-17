import { useState } from 'react';
import { assetUrl } from '../../utils/assetUrl';

// Lấy chữ cái đầu của từ đầu và từ cuối: "Vinh Ngô" -> "VN", "Lan" -> "L"
const getInitials = (name = '') => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return `${first}${last}`.toUpperCase();
};

// Hai cặp màu cho ảnh đại diện: nền nhạt / nền màu nhấn nhạt (đổi theo giao diện sáng/tối)
const TONES = ['bg-subtle text-ink-soft', 'bg-tint text-tint-ink'];

// Cùng một tên thì luôn ra cùng một màu
const pickTone = (name = '') => {
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
  return TONES[sum % TONES.length];
};

/**
 * <Avatar name="Vinh Ngô" src={user.avatar} size={40} />
 * size theo Figma: 32 (bình luận), 40 (danh sách), 44 (tác giả), 128 (trang cá nhân)
 */
const Avatar = ({ name = '', src, size = 40, className = '' }) => {
  // Ảnh lỗi thì quay về chữ cái đầu
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;
  const style = { width: size, height: size, fontSize: Math.round(size * 0.36) };

  if (showImage) {
    return (
      <img
        src={assetUrl(src)}
        alt={name}
        style={style}
        onError={() => setFailedSrc(src)}
        className={`shrink-0 rounded-full object-cover ${className}`}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={name || 'Ảnh đại diện'}
      style={style}
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold ${pickTone(name)} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
};

export default Avatar;
