import { useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import NavItem from './NavItem.jsx';
import NotificationSlot from './NotificationSlot.jsx';
import { BellIcon, BookmarkIcon, CompassIcon, HomeIcon, MapIcon, UserIcon } from '../common/icons.jsx';

// Thanh điều hướng chính, đúng 6 mục như Figma.
// "Bản đồ chuyến đi" và "Đã lưu" mở đúng tab tương ứng trên trang cá nhân (tab có trong Figma).
const NavBar = ({ onNavigate }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();

  const profilePath = user ? `/users/${user.id}` : '/login';
  const onProfile = Boolean(user) && pathname === `/users/${user.id}`;
  const tab = searchParams.get('tab');

  const items = [
    { key: 'home', to: '/feed', label: 'Trang chủ', icon: <HomeIcon />, active: pathname === '/feed' },
    { key: 'explore', to: '/', label: 'Khám phá', icon: <CompassIcon />, active: pathname === '/' },
    {
      key: 'map',
      to: user ? `${profilePath}?tab=map` : '/login',
      label: 'Bản đồ chuyến đi',
      icon: <MapIcon />,
      active: onProfile && tab === 'map',
    },
    {
      key: 'notifications',
      to: '/notifications',
      label: 'Thông báo',
      icon: <BellIcon />,
      active: pathname.startsWith('/notifications'),
      badge: <NotificationSlot />,
    },
    {
      key: 'saved',
      to: user ? `${profilePath}?tab=saved` : '/login',
      label: 'Đã lưu',
      icon: <BookmarkIcon />,
      active: onProfile && tab === 'saved',
    },
    {
      key: 'profile',
      to: profilePath,
      label: 'Trang cá nhân',
      icon: <UserIcon />,
      active: onProfile && tab !== 'map' && tab !== 'saved',
    },
  ];

  return (
    <nav aria-label="Điều hướng chính" className="flex flex-col gap-1.5">
      {items.map(({ key, ...item }) => (
        <NavItem key={key} {...item} onClick={onNavigate} />
      ))}
    </nav>
  );
};

export default NavBar;
