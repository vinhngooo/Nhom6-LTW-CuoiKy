import { useEffect, useState } from 'react';
import api from '../../services/api';

const LIMIT = 12;

const usePostList = ({ q = '', location = '', hashtag = '' } = {}) => {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError(null);

      const params = { page, limit: LIMIT };
      if (q) params.q = q;
      if (location) params.location = location;
      if (hashtag) params.hashtag = hashtag;

      try {
        const res = await api.get('/posts', { params, signal: controller.signal });
        if (controller.signal.aborted) return;
        setItems((prev) => (page === 1 ? res.data.items : [...prev, ...res.data.items]));
        setTotal(res.data.total);
        setHasMore(res.data.hasMore);
      } catch (err) {
        if (controller.signal.aborted || err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
        setError(err.response?.data?.message || err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, [q, location, hashtag, page, attempt]);

  const loadMore = () => {
    if (!loading && hasMore) setPage((current) => current + 1);
  };

  const retry = () => setAttempt((count) => count + 1);

  return { items, total, hasMore, loading, error, loadMore, retry };
};

export default usePostList;