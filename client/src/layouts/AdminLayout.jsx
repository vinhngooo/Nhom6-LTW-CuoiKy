import { Link, Outlet, useLocation } from 'react-router-dom';
import Logo from '../components/common/Logo.jsx';
import NavItem from '../components/layout/NavItem.jsx';
import { BackIcon, ChartIcon, FlagIcon, UsersIcon } from '../components/common/icons.jsx';

// TV5 – layout trang quản trị (nested routes + <Outlet />)
// TV1 chỉnh giao diện cho đồng bộ với thanh bên của MainLayout.
const adminNav = [
  { to: '/admin', label: 'Báo cáo vi phạm', icon: <FlagIcon />, end: true },
  { to: '/admin/users', label: 'Tài khoản', icon: <UsersIcon /> },
  { to: '/admin/stats', label: 'Thống kê', icon: <ChartIcon /> },
];

const AdminLayout = () => {
  const { pathname } = useLocation();
  const isActive = (to, end) => (end ? pathname === to : pathname.startsWith(to));

  return (
    <div className="flex min-h-screen flex-col bg-page lg:flex-row">
      <aside className="border-b border-line bg-surface px-3 py-4 lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0 lg:pt-6">
        <Link to="/" aria-label="Noma – về trang khám phá" className="mb-1 ml-3 inline-flex">
          <Logo size={28} />
        </Link>
        <p className="mb-4 ml-3 text-xs font-medium text-tint-ink lg:mb-6">QUẢN TRỊ</p>

        <nav aria-label="Điều hướng quản trị" className="flex gap-0.5 overflow-x-auto lg:flex-col">
          {adminNav.map(({ to, label, icon, end }) => (
            <NavItem key={to} to={to} label={label} icon={icon} active={isActive(to, end)} />
          ))}
        </nav>

        <Link
          to="/"
          className="mt-4 ml-3 hidden items-center gap-2 text-sm font-medium text-muted hover:text-ink lg:inline-flex"
        >
          <BackIcon size={18} />
          Về Noma
        </Link>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 lg:px-10 lg:pt-7">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
