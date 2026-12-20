import { formatCount, formatMoney } from '../../utils/formatNumber';

const DIVIDERS = [
  'border-r border-line',
  'sm:border-r sm:border-line',
  'border-r border-t border-line sm:border-t-0',
  'border-t border-line sm:border-t-0',
];

const ProfileStats = ({
  stats,
  followerCount,
  followingCount,
  onShowFollowList,
}) => {
  const items = [
    {
      label: 'Nhật ký',
      value: formatCount(stats?.postCount ?? 0),
    },
    {
      label: 'Địa điểm',
      value: formatCount(stats?.placeCount ?? 0),
    },
    {
      label: 'Người theo dõi',
      value: formatCount(followerCount),
      type: 'followers',
    },
    {
      label: 'Đang theo dõi',
      value: formatCount(followingCount),
      type: 'following',
    },
  ];

  return (
    <section className="flex flex-col gap-5 lg:flex-row">
      <div className="grid flex-1 grid-cols-2 content-center rounded-[18px] border border-line bg-surface px-2 py-4 sm:grid-cols-4 sm:py-5">
        {items.map(({ label, value, type }, index) => {
          const Item = type ? 'button' : 'div';

          return (
            <Item
              key={label}
              type={type ? 'button' : undefined}
              onClick={
                type ? () => onShowFollowList(type) : undefined
              }
              aria-haspopup={type ? 'dialog' : undefined}
              className={`flex flex-col-reverse items-center justify-center gap-1.5 px-2 py-3 sm:py-0 ${
                DIVIDERS[index]
              } ${
                type
                  ? 'cursor-pointer transition-colors hover:bg-subtle focus-visible:ring-2 focus-visible:ring-primary'
                  : ''
              }`}
            >
              <span className="text-xs font-medium whitespace-nowrap text-muted">
                {label}
              </span>

              <span className="font-display text-[26px] leading-none font-semibold text-ink tabular-nums">
                {value}
              </span>
            </Item>
          );
        })}
      </div>

      <div className="flex flex-col justify-center gap-1 rounded-[18px] bg-tint px-[22px] py-4 lg:w-[380px]">
        <p className="text-xs font-semibold text-tint-ink">
          Tổng chi phí các chuyến đi
        </p>

        <p className="font-display text-[24px] font-semibold leading-tight text-ink">
          {formatMoney(stats?.totalCost ?? 0)}
        </p>

        <p className="text-xs font-medium text-ink-soft">
          {stats?.postCount
            ? `Trung bình ${formatMoney(
                Math.round(stats.totalCost / stats.postCount)
              )} mỗi chuyến`
            : 'Chưa có chuyến đi nào'}
        </p>
      </div>
    </section>
  );
};

export default ProfileStats;
