/**
 * Khung hiển thị khi danh sách trống.
 *   <EmptyState
 *     icon={<BookIcon />}
 *     title="Chưa có nhật ký nào"
 *     description="Viết chuyến đi đầu tiên của bạn nhé."
 *     action={<Button as={Link} to="/posts/new">Viết nhật ký</Button>}
 *   />
 */
const EmptyState = ({ icon, title, description, action, className = '' }) => (
  <div
    className={`flex flex-col items-center rounded-[18px] border border-line bg-surface px-6 py-10 text-center ${className}`}
  >
    {icon && (
      <span className="mb-4 inline-flex size-12 items-center justify-center rounded-xl bg-navy-100 text-navy-700">
        {icon}
      </span>
    )}
    <h3 className="text-base font-semibold text-ink">{title}</h3>
    {description && <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
