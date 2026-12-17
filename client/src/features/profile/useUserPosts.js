import { useEffect, useState } from 'react';
import api from '../../services/api';

/**
 * Danh sách bài của một người, có "Xem thêm".
 * Trang mới được nối vào cuối; dữ liệu và số trang đi cùng nhau nên không bị lặp bài.
 * Đổi sang người khác thì component dùng hook này nên được render lại với key={userId}.
 */
const useUserPosts = (userId) => {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/users/${userId}/posts`, { params: { page }, signal: controller.signal });
        setItems((prev) => (page === 1 ? res.data.items : [...prev, ...res.data.items]));
        setTotal(res.data.total);
        setHasMore(res.data.hasMore);
      } catch (err) {
        if (err.name === 'CanceledError') return;
        setError(err.response?.data?.message || err.message);
      }
      if (!controller.signal.aborted) setLoading(false);
    };

    load();
    return () => controller.abort();
  }, [userId, page]);

  const loadMore = () => {
    if (!loading && hasMore) setPage((p) => p + 1);
  };

  return { items, total, hasMore, loading, error, loadMore };
};

export default useUserPosts;
