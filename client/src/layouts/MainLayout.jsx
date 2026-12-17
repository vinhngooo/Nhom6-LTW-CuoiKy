import { Outlet } from 'react-router-dom';
import SidebarContent from '../components/layout/SidebarContent.jsx';
import MobileHeader from '../components/layout/MobileHeader.jsx';
import Footer from '../components/layout/Footer.jsx';

// TV1 – layout chính: thanh bên trái 240px cố định (gọn như thanh bên Instagram) + vùng nội dung.
// Màn hẹp (< 1024px): ẩn thanh bên, thay bằng header có nút hamburger.
const MainLayout = () => (
  <div className="flex min-h-screen bg-page">
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-line bg-surface lg:block">
      <SidebarContent />
    </aside>

    <div className="flex min-w-0 flex-1 flex-col">
      <MobileHeader />
      <main className="flex-1 px-4 py-6 lg:px-10 lg:pt-7">
        <Outlet />
      </main>
      <Footer className="px-4 pb-6 lg:px-10" />
    </div>
  </div>
);

export default MainLayout;
