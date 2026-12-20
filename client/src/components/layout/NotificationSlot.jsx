import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../../contexts/AuthContext';
import { fetchUnreadCount } from '../../features/notifications/notificationsSlice.js';

const NotificationSlot = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const count = useSelector((state) => state.notifications.unreadCount);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return undefined;
    dispatch(fetchUnreadCount());
    const timer = setInterval(() => {
      dispatch(fetchUnreadCount());
    }, 30000);
    return () => clearInterval(timer);
  }, [dispatch, userId]);

  if (!userId || !count) return null;
  return (
    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold text-white">
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default NotificationSlot;