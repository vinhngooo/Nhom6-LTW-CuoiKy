import { Link } from 'react-router-dom';

// Một mục trong thanh điều hướng (Figma: Nav/...). Đang chọn thì nền xanh sương, chữ đậm.
const NavItem = ({ to, icon, label, active = false, badge = null, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    aria-current={active ? 'page' : undefined}
    className={`flex items-center gap-3.5 rounded-xl px-3.5 py-[11px] text-[15px] transition-colors ${
      active
        ? 'bg-navy-100 font-semibold text-navy-900'
        : 'text-navy-700 hover:bg-navy-100/60 dark:text-navy-100 dark:hover:bg-navy-700'
    }`}
  >
    {icon}
    <span className="flex-1">{label}</span>
    {badge}
  </Link>
);

export default NavItem;
