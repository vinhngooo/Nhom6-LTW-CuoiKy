import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';

// type: 'followers' hoặc 'following'
const FollowListModal = ({ userId, type, onClose }) => {
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState([]);

  const { data, loading, error } = useFetch(`/users/${userId}/${type}?page=${page}`);

  // Nối thêm kết quả của trang mới vào danh sách đã có
  useEffect(() => {
    if (!data) return;
    setUsers((prev) => {
      const seen = new Set(prev.map((u) => u._id));
      return [...prev, ...data.users.filter((u) => !seen.has(u._id))];
    });
  }, [data]);

  // Nhấn Esc để đóng
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const title = type === 'followers' ? 'Người theo dõi' : 'Đang theo dõi';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-[20px] border border-line bg-elevated p-5 text-ink shadow-pop"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Đóng">
            ✕
          </button>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}

        <ul className="space-y-3">
          {users.map((u) => (
            <li key={u._id}>
              <Link
                to={`/users/${u._id}`}
                onClick={onClose}
                className="flex items-center gap-3"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-tint font-semibold text-tint-ink">
                  {u.name?.[0]?.toUpperCase()}
                </span>
                <span>
                  <span className="block font-medium">{u.name}</span>
                  {u.bio && <span className="block text-sm text-muted">{u.bio}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {!loading && !error && users.length === 0 && (
          <p className="text-sm text-muted">Chưa có ai.</p>
        )}
        {loading && <p className="mt-2 text-sm">Đang tải...</p>}

        {data?.hasMore && !loading && (
          <button
            type="button"
            onClick={() => setPage((p) => p + 1)}
            className="mt-3 w-full cursor-pointer rounded-full border border-line py-2 text-sm font-medium hover:bg-subtle"
          >
            Xem thêm
          </button>
        )}
      </div>
    </div>
  );
};

export default FollowListModal;