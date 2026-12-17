import Spinner from './Spinner.jsx';

// Kiểu nút lấy theo Figma:
//   primary – nền màu nhấn: xanh biển khi sáng, cam khi tối (nút "Viết nhật ký")
//   outline – viền xanh thẳm (nút "Theo dõi", "Chỉnh sửa hồ sơ")
//   text    – chữ màu nhấn, không nền (liên kết "Đọc nhật ký →")
const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  outline: 'border border-ink text-ink hover:bg-subtle',
  text: 'text-tint-ink hover:underline',
};

// sm: "Theo dõi" · md: "Chỉnh sửa hồ sơ" · lg: "Viết nhật ký"
const SIZES = {
  sm: 'gap-1.5 px-3.5 py-1.5 text-xs font-medium',
  md: 'gap-2 px-[18px] py-2.5 text-sm font-semibold',
  lg: 'gap-2 px-6 py-[13px] text-sm font-semibold',
};

/**
 * <Button>Lưu</Button>
 * <Button variant="outline" size="sm">Theo dõi</Button>
 * <Button loading>Đang lưu</Button>
 * <Button as={Link} to="/posts/new" icon={<PlusIcon />} fullWidth size="lg">Viết nhật ký</Button>
 */
const Button = ({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon = null,
  className = '',
  children,
  ...props
}) => {
  const isButton = Component === 'button';
  const isDisabled = disabled || loading;
  const padding = variant === 'text' ? '' : SIZES[size] ?? SIZES.md;
  const textSize = variant === 'text' ? 'gap-1.5 text-sm font-semibold' : '';

  return (
    <Component
      {...(isButton && { type: 'button', disabled: isDisabled })}
      {...props}
      aria-busy={loading || undefined}
      aria-disabled={!isButton && isDisabled ? true : undefined}
      className={`inline-flex cursor-pointer items-center justify-center rounded-full transition active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:pointer-events-none aria-disabled:opacity-60 ${
        VARIANTS[variant] ?? VARIANTS.primary
      } ${padding} ${textSize} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {loading ? <Spinner size="sm" label="Đang xử lý" /> : icon}
      {children}
    </Component>
  );
};

export default Button;
