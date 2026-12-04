import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../common/Logo.jsx';
import { CloseIcon, MenuIcon } from '../common/icons.jsx';
import SidebarContent from './SidebarContent.jsx';

// Header trên điện thoại/màn hẹp: logo + nút hamburger.
// Bấm hamburger thì thanh bên (giống bản máy tính) trượt ra từ bên trái.
const MobileHeader = () => {
  const [open, setOpen] = useState(false);
  const { pathname, search } = useLocation();

  // Đổi trang thì tự đóng menu
  useEffect(() => {
    setOpen(false);
  }, [pathname, search]);

  // Esc để đóng, khóa cuộn trang phía sau; gỡ listener khi đóng
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
        <Link to="/" aria-label="Noma – về trang khám phá">
          <Logo size={30} />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-navy-100 dark:hover:bg-navy-900"
        >
          <MenuIcon size={24} />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy-900/60" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside
            id="mobile-menu"
            aria-label="Menu"
            className="absolute inset-y-0 left-0 flex w-[264px] max-w-[85vw] flex-col bg-surface"
          >
            <div className="flex items-center justify-between px-5 pt-5">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng menu"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-navy-100 hover:text-ink dark:hover:bg-navy-900"
              >
                <CloseIcon size={20} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <SidebarContent showLogo={false} onNavigate={() => setOpen(false)} />
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export default MobileHeader;
