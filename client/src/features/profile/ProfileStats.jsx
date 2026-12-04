import { formatCount, formatMoney } from '../../utils/formatNumber';

// Hàng thống kê theo Figma: thẻ trắng 4 số + thẻ xanh thẳm bên phải.
// Thẻ xanh hiển thị tổng chi phí (số liệu có trong API /stats).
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

      <div className="flex flex-col justify-center gap-2.5 rounded-[18px] bg-navy-900 px-[22px] py-[18px] lg:w-[380px] dark:border dark:border-line">
        <div className="flex items-center gap-2">
          <p className="flex-1 text-sm font-semibold text-white">Tổng chi phí các chuyến đi</p>
          <p className="text-sm font-semibold text-desert-300">{formatMoney(stats?.totalCost ?? 0)}</p>
        </div>
        <p className="text-xs font-medium text-white/75">
          {stats?.postCount
            ? `Trung bình ${formatMoney(Math.round(stats.totalCost / stats.postCount))} mỗi chuyến`
            : 'Chưa có chuyến đi nào'}
        </p>
      </div>
    </section>
  );
};

export default ProfileStats;
