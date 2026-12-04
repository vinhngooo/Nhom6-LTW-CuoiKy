const SIZES = {
  sm: 'size-4 border-2',
  md: 'size-5 border-2',
  lg: 'size-8 border-[3px]',
};

// Vòng xoay đang tải. Màu lấy theo màu chữ của phần tử cha (currentColor).
const Spinner = ({ size = 'md', label = 'Đang tải', className = '' }) => (
  <span
    role="status"
    aria-label={label}
    className={`inline-block shrink-0 animate-spin rounded-full border-current border-t-transparent ${SIZES[size] ?? SIZES.md} ${className}`}
  />
);

export default Spinner;
