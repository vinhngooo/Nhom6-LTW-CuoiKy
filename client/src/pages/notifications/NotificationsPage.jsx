import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api.js';
import { assetUrl } from '../../utils/assetUrl';

const TYPE_TEXT = {
  like: 'đã thích bài viết của bạn',
  comment: 'đã bình luận về bài viết của bạn',
  follow: 'đã bắt đầu theo dõi bạn',
  report: 'liên quan đến báo cáo vi phạm',
};

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return 'Vừa xong';
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  return new Date(dateStr).toLocaleDateString('vi-VN');
};

const NotificationsPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const fetchNotifications = useCallback(async (pageNum = 1, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError('');

      const res = await api.get('/notifications', {
        params: { page: pageNum, limit: 15 },
      });

      const payload = res.data?.data ?? res.data;
      const list = payload?.items ?? payload?.notifications ?? (Array.isArray(payload) ? payload : []);
      const totalPages = payload?.pagination?.totalPages ?? payload?.totalPages ?? 1;

      setItems((prev) => (append ? [...prev, ...list] : list));
      setPage(pageNum);
      setHasMore(pageNum < totalPages);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách thông báo.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications(1, false);
  }, [fetchNotifications]);

  const handleMarkAsRead = async (noti) => {
    if (!noti.isRead) {
      try {
        await api.patch(`/notifications/${noti._id}/read`);
        setItems((prev) =>
          prev.map((item) => (item._id === noti._id ? { ...item, isRead: true } : item))
        );
        window.dispatchEvent(new Event('notifications:updated'));
      } catch {
        // Không chặn điều hướng nếu đánh dấu lỗi
      }
    }

    if (noti.post?._id || noti.post) {
      const postId = typeof noti.post === 'object' ? noti.post._id : noti.post;
      navigate(`/posts/${postId}`);
    } else if (noti.sender?._id || noti.actor?._id) {
      const userId = noti.sender?._id || noti.actor?._id;
      navigate(`/users/${userId}`);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
      window.dispatchEvent(new Event('notifications:updated'));
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể đánh dấu tất cả đã đọc.');
    }
  };

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">Thông báo</h1>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            {unreadCount > 0 ? `Bạn có ${unreadCount} thông báo chưa đọc` : 'Bạn đã đọc hết thông báo'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            Đánh dấu tất cả đã đọc
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-stone-500">Đang tải thông báo...</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 py-14 text-center dark:border-stone-700">
          <p className="text-base font-medium text-stone-700 dark:text-stone-300">Chưa có thông báo nào</p>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Khi có người thích, bình luận hoặc theo dõi bạn, thông báo sẽ hiện ở đây.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-900">
          {items.map((noti) => {
            const actor = noti.sender || noti.actor;
            const actorName = actor?.fullName || actor?.username || 'Ai đó';
            const message = noti.message || TYPE_TEXT[noti.type] || 'có tương tác mới với bạn';

            return (
              <button
                key={noti._id}
                type="button"
                onClick={() => handleMarkAsRead(noti)}
                className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition hover:bg-stone-50 dark:hover:bg-stone-800/70 ${
                  !noti.isRead ? 'bg-amber-50/60 dark:bg-amber-950/20' : ''
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-200 text-sm font-semibold text-stone-700 dark:bg-stone-700 dark:text-stone-200">
                  {actor?.avatar ? (
                    <img
                      src={assetUrl(actor.avatar)}
                      alt={actorName}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    actorName.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm text-stone-800 dark:text-stone-200">
                    <span className="font-semibold">{actorName}</span> {message}
                  </p>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    {formatTime(noti.createdAt)}
                  </p>
                </div>

                {!noti.isRead && (
                  <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-red-500" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="mt-4 text-center">
          <button
            type="button"
            disabled={loadingMore}
            onClick={() => fetchNotifications(page + 1, true)}
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 disabled:opacity-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            {loadingMore ? 'Đang tải...' : 'Xem thêm'}
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;