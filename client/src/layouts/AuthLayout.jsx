import { Link, Outlet } from 'react-router-dom';
import Logo from '../components/common/Logo.jsx';

// Layout cho trang đăng nhập / đăng ký (TV2 dùng, TV1 chỉnh giao diện)
const AuthLayout = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-page px-4 py-10">
    <Link to="/" aria-label="Noma – về trang khám phá" className="mb-6">
      <Logo />
    </Link>
    <main className="w-full max-w-md rounded-[20px] border border-line bg-surface p-6 sm:p-8">
      <Outlet />
    </main>
  </div>
);

export default AuthLayout;
