import { useEffect, useState, useCallback } from 'react';
import api, { TOKEN_KEY } from '../../services/api.js';

const NotificationSlot = () => {
  const [count, setCount] = useState(0);

  const fetchUnreadCount = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setCount(0);
      return;
    }

    try {
      const res = await api.get('/notifications/unread-count');
      const unread = res.data?.data?.count ?? res.data?.count ?? 0;
      setCount(unread);
    } catch {
      // Bỏ qua lỗi mạng/401 để không làm gián đoạn sidebar
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();

    // Cập nhật lại mỗi 30 giây và ngay khi trang Thông báo đánh dấu đã đọc
    const interval = setInterval(fetchUnreadCount, 30000);
    window.addEventListener('notifications:updated', fetchUnreadCount);
    window.addEventListener('auth:unauthorized', () => setCount(0));

    return () => {
      clearInterval(interval);
      window.removeEventListener('notifications:updated', fetchUnreadCount);
    };
  }, [fetchUnreadCount]);

  if (!count) return null;

  return (
    <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-xs font-semibold text-white">
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default NotificationSlot;