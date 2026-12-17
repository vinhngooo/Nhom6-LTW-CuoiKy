import { Link } from 'react-router-dom';

// Một mục trong thanh điều hướng (Figma: Nav/...). Đang chọn thì nền xanh sương, chữ đậm.
const NavItem = ({ to, icon, label, active = false, badge = null, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    aria-current={active ? 'page' : undefined}
    className={`flex items-center gap-3.5 rounded-xl px-3.5 py-[11px] text-[15px] transition-colors ${
      active
        ? 'bg-subtle font-semibold text-ink'
        : 'text-ink-soft hover:bg-subtle/60 hover:text-ink'
    }`}
  >
    {icon}
    <span className="flex-1">{label}</span>
    {badge}
  </Link>
);

export default NavItem;
