import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import Avatar from '../common/Avatar.jsx';
import Button from '../common/Button.jsx';
import ThemeToggle from '../common/ThemeToggle.jsx';
import { ChartIcon, LogOutIcon, MoreIcon, UserIcon } from '../common/icons.jsx';

const menuItemClass =
  'flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-ink transition-colors hover:bg-subtle active:opacity-50';

const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
);

// Khối tài khoản ở cuối thanh bên (Figma: "Current user").
// Chưa đăng nhập: nút Đăng nhập + nút đổi giao diện.
const AccountMenu = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  // Bấm ra ngoài hoặc nhấn Esc thì đóng menu; gỡ listener khi đóng
  useEffect(() => {
    if (!open) return undefined;
    const handlePointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Button as={Link} to="/login" variant="outline" fullWidth onClick={onNavigate}>
          Đăng nhập
        </Button>
        <ThemeToggle className="shrink-0" />
      </div>
    );
  }

  const handleLogout = () => {
    setOpen(false);
    logout();
    onNavigate?.();
    navigate('/');
  };

  return (
    <div ref={rootRef} className="relative">
      {open && (
        <div
          role="menu"
          aria-label="Tài khoản"
          className="absolute inset-x-0 bottom-full mb-2 origin-bottom-left animate-ig-pop rounded-[18px] border border-line bg-elevated p-1.5 shadow-pop"
        >
          <Link
            role="menuitem"
            to={`/users/${user.id}`}
            className={menuItemClass}
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
          >
            <UserIcon size={18} />
            Trang cá nhân
          </Link>
          {user.role === 'admin' && (
            <Link
              role="menuitem"
              to="/admin"
              className={menuItemClass}
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
            >
              <ChartIcon size={18} />
              Trang quản trị
            </Link>
          )}
          <button role="menuitem" type="button" className={menuItemClass} onClick={toggleTheme}>
            <MoonIcon />
            {isDark ? 'Giao diện sáng' : 'Giao diện tối'}
          </button>
          <button role="menuitem" type="button" className={menuItemClass} onClick={handleLogout}>
            <LogOutIcon size={18} />
            Đăng xuất
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Mở menu tài khoản"
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-subtle/60 active:opacity-50"
      >
        <Avatar name={user.name} src={user.avatar} size={32} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-ink">{user.name}</span>
          <span className="block truncate text-xs font-medium text-muted">{user.email}</span>
        </span>
        <MoreIcon size={18} className="text-muted" />
      </button>
    </div>
  );
};

export default AccountMenu;