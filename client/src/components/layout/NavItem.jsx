import { Link } from 'react-router-dom';

// Một mục trong thanh điều hướng (Figma: Nav/...). Đang chọn thì nền xanh sương, chữ đậm.
// Như thanh bên Instagram: rê chuột thì icon phóng nhẹ 1.1 lần, nhấn giữ thì mờ đi.
const NavItem = ({ to, icon, label, active = false, badge = null, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    aria-current={active ? 'page' : undefined}
    className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition active:opacity-50 ${
      active
        ? 'bg-subtle font-semibold text-ink'
        : 'text-ink-soft hover:bg-subtle/60 hover:text-ink'
    }`}
  >
    <span className="inline-flex transition-transform duration-200 group-hover:scale-110 [&_svg]:size-5">{icon}</span>
    <span className="flex-1">{label}</span>
    {badge}
  </Link>
);

export default NavItem;
