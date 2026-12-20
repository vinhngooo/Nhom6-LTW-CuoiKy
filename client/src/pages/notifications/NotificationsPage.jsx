import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api.js';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { BellIcon } from '../../components/common/icons.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import {
  clearUnread,
  decrementUnread,
  fetchUnreadCount,
} from '../../features/notifications/notificationsSlice.js';
import { formatTimeAgo } from '../../utils/formatTime.js';

const TYPE_TEXT = {
  like: 'đã thích bài viết của bạn',
  comment: 'đã bình luận về bài viết của bạn',
  reply: 'đã trả lời bình luận của bạn',
  follow: 'đã bắt đầu theo dõi bạn',
};

const NotificationsPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();
  const unreadCount = useSelector((state) => state.notifications.unreadCount);
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchNotifications = useCallback(
    async (pageNum = 1, append = false) => {
      try {
        if (append) setLoadingMore(true);
        else setLoading(true);

        const res = await api.get('/notifications', {
          params: { page: pageNum, limit: 15 },
        });

        const { items: list = [], pagination } = res.data;
        const totalPages = pagination?.totalPages ?? 1;

        setItems((prev) => {
          if (!append) return list;
          const seen = new Set(prev.map((n) => n._id));
          return [...prev, ...list.filter((n) => !seen.has(n._id))];
        });
        setPage(pageNum);
        setHasMore(pageNum < totalPages);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Không thể tải danh sách thông báo.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    fetchNotifications(1, false);
    dispatch(fetchUnreadCount());
  }, [fetchNotifications, dispatch]);

  const handleMarkAsRead = async (noti) => {
    if (!noti.isRead) {
      try {
        await api.patch(`/notifications/${noti._id}/read`);
        setItems((prev) =>
          prev.map((item) => (item._id === noti._id ? { ...item, isRead: true } : item))
        );
        dispatch(decrementUnread());
      } catch {
        // Không chặn điều hướng nếu đánh dấu lỗi
      }
    }

    if (noti.type === 'follow') {
      if (noti.actor?._id) navigate(`/users/${noti.actor._id}`);
      return;
    }

    const postId = typeof noti.post === 'object' ? noti.post?._id : noti.post;
    if (postId) {
      navigate(`/posts/${postId}`);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
      dispatch(clearUnread());
      toast.success('Đã đánh dấu tất cả thông báo là đã đọc');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể đánh dấu tất cả đã đọc.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Thông báo</h1>
          <p className="text-sm text-muted">
            {unreadCount > 0 ? `Bạn có ${unreadCount} thông báo chưa đọc` : 'Bạn đã đọc hết thông báo'}
          </p>
        </div>

        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
            Đánh dấu tất cả đã đọc
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="md" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<BellIcon size={32} />}
          title="Chưa có thông báo nào"
          description="Khi có người thích, bình luận hoặc theo dõi bạn, thông báo sẽ hiện ở đây."
        />
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-[18px] border border-line bg-surface">
          {items.map((noti) => {
            const actorName = noti.actor?.name ?? 'Ai đó';
            const message = TYPE_TEXT[noti.type] || 'có tương tác mới với bạn';
            const isPostDeleted = noti.type !== 'follow' && !noti.post;

            return (
              <button
                key={noti._id}
                type="button"
                onClick={() => handleMarkAsRead(noti)}
                className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition hover:bg-subtle ${
                  !noti.isRead ? 'bg-tint/40' : ''
                }`}
              >
                <Avatar name={actorName} src={noti.actor?.avatar} size={40} />

                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink">
                    <span className="font-semibold">{actorName}</span> {message}
                    {isPostDeleted && (
                      <span className="ml-1 text-xs text-muted">(bài viết không còn)</span>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-muted">{formatTimeAgo(noti.createdAt)}</p>
                </div>

                {!noti.isRead && (
                  <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="mt-4 text-center">
          <Button
            variant="outline"
            size="sm"
            loading={loadingMore}
            onClick={() => fetchNotifications(page + 1, true)}
          >
            Xem thêm
          </Button>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;