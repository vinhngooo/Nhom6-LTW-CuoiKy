// Logo Noma: la bàn cách điệu, hình vẽ xuất từ Figma (component Logo/Mark).
// Vòng và nửa kim phía nam dùng currentColor để tự đổi màu theo giao diện sáng/tối.
export const LogoMark = ({ size = 36, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 256 256"
    fill="none"
    aria-hidden="true"
    className={`shrink-0 text-ink ${className}`}
  >
    {/* Nét vẽ dày bằng tỉ lệ của logo 36px trong Figma (nét 4px) */}
    <path
      d="M216 128C216 176.601 176.601 216 128 216C79.3989 216 40 176.601 40 128C40 79.3989 79.3989 40 128 40C176.601 40 216 79.3989 216 128Z"
      stroke="currentColor"
      strokeWidth="28"
    />
    <path d="M154.223 63.0971L140.981 133.244L115.019 122.756L154.223 63.0971Z" className="fill-primary" />
    <path d="M115.02 122.756L140.981 133.244L101.778 192.903L115.02 122.756Z" fill="currentColor" />
  </svg>
);

// Logo ngang: la bàn + chữ "noma" (component Logo/Lockup trong Figma)
const Logo = ({ size = 36, className = '' }) => (
  <span className={`inline-flex items-center gap-2 ${className}`}>
    <LogoMark size={size} />
    <span
      className="font-display font-semibold tracking-[-0.02em] text-ink"
      style={{ fontSize: Math.round(size * 0.78), lineHeight: 1 }}
    >
      noma
    </span>
  </span>
);

export default Logo;
