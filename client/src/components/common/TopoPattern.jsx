// Hoạ tiết đường đồng mức (như bản đồ địa hình) – dùng làm nền cho chỗ chưa có ảnh:
// ảnh bìa trang cá nhân, ô nhật ký không có ảnh. Màu nét lấy theo màu chữ của phần tử cha (currentColor).
//
//   <div className="relative text-navy-500/25">
//     <TopoPattern />
//   </div>

// Mỗi "đỉnh núi" là một chùm elip đồng tâm, xoay nhẹ cho tự nhiên
const PEAKS = [
  { cx: 70, cy: 60, rings: 7, rotate: -18 },
  { cx: 300, cy: 170, rings: 9, rotate: 24 },
  { cx: 380, cy: 20, rings: 5, rotate: 10 },
];

const TopoPattern = ({ className = '' }) => (
  <svg
    viewBox="0 0 400 240"
    preserveAspectRatio="xMidYMid slice"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 size-full ${className}`}
  >
    {PEAKS.map(({ cx, cy, rings, rotate }) =>
      Array.from({ length: rings }, (_, i) => (
        <ellipse
          key={`${cx}-${i}`}
          cx={cx}
          cy={cy}
          rx={14 + i * 17}
          ry={9 + i * 12}
          transform={`rotate(${rotate} ${cx} ${cy})`}
        />
      )),
    )}
  </svg>
);

export default TopoPattern;
