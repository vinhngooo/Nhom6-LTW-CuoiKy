const SIZES = { sm: 16, md: 20, lg: 32 };

// 8 nan quanh tâm, nan sau nhạt dần; cả vòng xoay từng nấc một (steps) như vòng tải của Instagram
const SPOKES = Array.from({ length: 8 }, (_, index) => index);

// Vòng xoay đang tải. Màu lấy theo màu chữ của phần tử cha (currentColor).
const Spinner = ({ size = 'md', label = 'Đang tải', className = '' }) => {
  const px = SIZES[size] ?? SIZES.md;
  return (
    <span role="status" aria-label={label} className={`inline-flex shrink-0 ${className}`}>
      <svg width={px} height={px} viewBox="0 0 100 100" className="animate-ig-spinner" aria-hidden="true">
        {SPOKES.map((index) => (
          <rect
            key={index}
            x="44"
            y="6"
            width="12"
            height="28"
            rx="6"
            fill="currentColor"
            opacity={1 - index * 0.11}
            transform={`rotate(${-index * 45} 50 50)`}
          />
        ))}
      </svg>
    </span>
  );
};

export default Spinner;
