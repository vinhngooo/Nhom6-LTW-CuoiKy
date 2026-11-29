import { Link } from 'react-router-dom';

// TV1 – trang 404
const NotFoundPage = () => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
    <h1 className="text-5xl font-bold text-brand-600">404</h1>
    <p>Trang bạn tìm không tồn tại.</p>
    <Link to="/" className="font-medium text-brand-600 hover:underline">
      Về trang chủ
    </Link>
  </main>
);

export default NotFoundPage;
