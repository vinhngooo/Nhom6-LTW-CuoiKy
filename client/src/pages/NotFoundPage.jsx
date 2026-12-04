import { Link } from 'react-router-dom';
import { LogoMark } from '../components/common/Logo.jsx';
import Button from '../components/common/Button.jsx';

// TV1 – trang 404
const NotFoundPage = () => (
  <main className="flex min-h-screen flex-col items-center justify-center bg-page px-4 text-center">
    <LogoMark size={64} />
    <h1 className="mt-6 font-display text-[44px] font-semibold leading-tight text-ink">404</h1>
    <p className="mt-2 text-base font-semibold text-ink">Lạc đường rồi</p>
    <p className="mt-1 max-w-sm text-sm text-muted">Trang bạn tìm không tồn tại hoặc đã bị xoá.</p>
    <Button as={Link} to="/" className="mt-6">
      Về trang khám phá
    </Button>
  </main>
);

export default NotFoundPage;
