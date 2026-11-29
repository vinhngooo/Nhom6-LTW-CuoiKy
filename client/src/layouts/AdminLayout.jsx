import { Link, NavLink, Outlet } from 'react-router-dom';

// TV5 – layout trang quản trị (nested routes + <Outlet />)
const adminNav = [
  { to: '/admin', label: 'Báo cáo vi phạm', end: true },
  { to: '/admin/users', label: 'Tài khoản' },
  { to: '/admin/stats', label: 'Thống kê' },
];

const navClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-brand-500 text-white' : 'hover:bg-slate-200 dark:hover:bg-slate-700'}`;

const AdminLayout = () => (
  <div className="flex min-h-screen flex-col md:flex-row">
    <aside className="border-b border-slate-200 bg-white p-4 md:w-56 md:border-r md:border-b-0 dark:border-slate-700 dark:bg-slate-800">
      <Link to="/" className="mb-4 block font-bold text-brand-600">
        Noma · Admin
      </Link>
      <nav aria-label="Điều hướng quản trị" className="flex gap-1 md:flex-col">
        {adminNav.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end} className={navClass}>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
    <main className="flex-1 p-4 md:p-6">
      <Outlet />
    </main>
  </div>
);

export default AdminLayout;
