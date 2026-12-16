import { formatCount, formatMoney } from '../../utils/formatNumber';

// Hàng thống kê: thẻ trắng 4 số + thẻ màu nhấn nhạt bên phải hiển thị tổng chi phí (số liệu từ API /stats).
// Đường kẻ giữa các ô: máy tính kẻ dọc giữa 4 cột; điện thoại kẻ dọc giữa 2 cột và kẻ ngang giữa 2 hàng
const DIVIDERS = [
  'border-r border-line',
  'sm:border-r sm:border-line',
  'border-r border-t border-line sm:border-t-0',
  'border-t border-line sm:border-t-0',
];

const ProfileStats = ({ stats, followerCount, followingCount }) => {
  const items = [
    { label: 'Nhật ký', value: formatCount(stats?.postCount ?? 0) },
    { label: 'Địa điểm', value: formatCount(stats?.placeCount ?? 0) },
    { label: 'Người theo dõi', value: formatCount(followerCount) },
    { label: 'Đang theo dõi', value: formatCount(followingCount) },
  ];

  return (
    <section className="flex flex-col gap-5 lg:flex-row">
      {/* 4 cột có đường kẻ mảnh ngăn cách; điện thoại chia 2 x 2. Nội dung luôn căn giữa theo chiều dọc
          vì thẻ này được kéo cao bằng thẻ chi phí bên cạnh. */}
      <dl className="grid flex-1 grid-cols-2 content-center rounded-[18px] border border-line bg-surface px-2 py-4 sm:grid-cols-4 sm:py-5">
        {items.map(({ label, value }, index) => (
          <div
            key={label}
            className={`flex flex-col-reverse items-center justify-center gap-1.5 px-2 py-3 sm:py-0 ${DIVIDERS[index]}`}
          >
            <dt className="text-xs font-medium whitespace-nowrap text-muted">{label}</dt>
            <dd className="font-display text-[26px] leading-none font-semibold text-ink tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col justify-center gap-1 rounded-[18px] bg-tint px-[22px] py-4 lg:w-[380px]">
        <p className="text-xs font-semibold text-tint-ink">Tổng chi phí các chuyến đi</p>
        <p className="font-display text-[24px] font-semibold leading-tight text-ink">{formatMoney(stats?.totalCost ?? 0)}</p>
        <p className="text-xs font-medium text-ink-soft">
          {stats?.postCount
            ? `Trung bình ${formatMoney(Math.round(stats.totalCost / stats.postCount))} mỗi chuyến`
            : 'Chưa có chuyến đi nào'}
        </p>
      </div>
    </section>
  );
};

export default ProfileStats;
