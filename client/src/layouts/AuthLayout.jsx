import { Link, Outlet } from 'react-router-dom';

// Layout cho trang đăng nhập / đăng ký (TV2 dùng, TV1 chỉnh giao diện)
const AuthLayout = () => (
  <div className="flex min-h-screen items-center justify-center px-4">
    <main className="w-full max-w-md rounded-2xl bg-white p-6 shadow dark:bg-slate-800">
      <Link to="/" className="mb-4 block text-center text-2xl font-bold text-brand-600">
        Noma
      </Link>
      <Outlet />
    </main>
  </div>
);

export default AuthLayout;
