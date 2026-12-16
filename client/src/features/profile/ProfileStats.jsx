import { formatCount, formatMoney } from '../../utils/formatNumber';

// Hàng thống kê: thẻ trắng 4 số + thẻ màu nhấn nhạt bên phải hiển thị tổng chi phí (số liệu từ API /stats).
const ProfileStats = ({ stats, followerCount, followingCount }) => {
  const items = [
    { label: 'Nhật ký', value: formatCount(stats?.postCount ?? 0) },
    { label: 'Địa điểm', value: formatCount(stats?.placeCount ?? 0) },
    { label: 'Người theo dõi', value: formatCount(followerCount) },
    { label: 'Đang theo dõi', value: formatCount(followingCount) },
  ];

  return (
    <section className="flex flex-col gap-5 lg:flex-row">
      <dl className="grid flex-1 grid-cols-2 gap-y-4 rounded-[18px] border border-line bg-surface py-[18px] sm:grid-cols-4">
        {items.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse items-center gap-0.5">
            <dt className="text-xs font-medium text-muted">{label}</dt>
            <dd className="font-display text-[22px] font-semibold leading-tight text-ink">{value}</dd>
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
