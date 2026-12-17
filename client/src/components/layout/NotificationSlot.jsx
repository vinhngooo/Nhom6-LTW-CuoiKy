import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api.js';

const NotificationSlot = () => {
  const { user } = useAuth();
  const [count, setCount] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    const load = async () => {
      try {
        const res = await api.get('/notifications/unread-count');
        if (active) setCount(res.data.count);
      } catch {
        // lỗi mạng thì giữ số cũ, không làm phiền người dùng
      }
    };
    load();
    const timer = setInterval(load, 30000);
    window.addEventListener('notifications:updated', load);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('notifications:updated', load);
    };
  }, [userId]);

  if (!userId || !count) return null;
  return (
    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold text-white">
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default NotificationSlot;