import { Link } from 'react-router-dom';
import Logo from '../common/Logo.jsx';
import Button from '../common/Button.jsx';
import { PlusIcon } from '../common/icons.jsx';
import NavBar from './NavBar.jsx';
import AccountMenu from './AccountMenu.jsx';

// Nội dung thanh bên trái theo Figma (Layout/Sidebar):
// logo, 6 mục điều hướng, nút "Viết nhật ký", khối tài khoản dưới cùng.
// Dùng chung cho thanh bên trên máy tính và menu trượt trên điện thoại.
const SidebarContent = ({ onNavigate, showLogo = true }) => (
  <div className="flex h-full flex-col px-5 pt-7 pb-6">
    {showLogo && (
      <Link to="/" onClick={onNavigate} aria-label="Noma – về trang khám phá" className="mb-7 self-start">
        <Logo />
      </Link>
    )}

    <NavBar onNavigate={onNavigate} />

    <Button
      as={Link}
      to="/posts/new"
      size="lg"
      fullWidth
      icon={<PlusIcon size={18} strokeWidth={2.25} />}
      onClick={onNavigate}
      className="mt-5"
    >
      Viết nhật ký
    </Button>

    <div className="mt-auto pt-6">
      <AccountMenu onNavigate={onNavigate} />
    </div>
  </div>
);

export default SidebarContent;
