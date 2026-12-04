import { Link, NavLink, Outlet } from 'react-router-dom';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

// TV1 – layout chính. Bản base chỉ có khung tối thiểu, TV1 thiết kế lại.
const navItems = [
  { to: '/', label: 'Khám phá', end: true },
  { to: '/feed', label: 'Bảng tin' },
  { to: '/search', label: 'Tìm kiếm' },
  { to: '/posts/new', label: 'Đăng bài' },
  { to: '/notifications', label: 'Thông báo' },
];

const navClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-brand-500 text-white' : 'text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700'
  }`;

const MainLayout = () => (
  <div className="flex min-h-screen flex-col">
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="text-lg font-bold text-brand-600">
          Noma
        </Link>
        <nav aria-label="Điều hướng chính" className="flex flex-wrap gap-1">
          {navItems.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={navClass}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {/* Header đầy đủ làm ở PR feature/main-layout, tạm đặt nút đổi giao diện ở đây */}
          <ThemeToggle />
          <Link to="/login" className="text-sm font-medium text-brand-600 hover:underline">
            Đăng nhập
          </Link>
        </div>
      </div>
    </header>

    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
      <Outlet />
    </main>

    <footer className="border-t border-line py-4 text-center text-sm text-muted">
      © Noma – BTL Lập trình Web
    </footer>
  </div>
);

export default MainLayout;
