import { useEffect, useState } from 'react';
import api from '../../services/api.js';

const AdminStatsPage = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get('/admin/stats/locations');
        const payload = res.data?.data ?? res.data;
        const list = payload?.locations ?? payload?.items ?? (Array.isArray(payload) ? payload : []);
        setLocations(list);
      } catch (err) {
        setError(err.response?.data?.message || 'Không thể tải thống kê địa điểm.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const maxPosts = Math.max(...locations.map((item) => item.postCount || 0), 1);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
          Thống kê Top địa điểm
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Các địa điểm du lịch có nhiều bài viết và lượt thích nhất trên Noma
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-stone-500">Đang tải thống kê...</div>
      ) : locations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 py-14 text-center text-sm text-stone-500 dark:border-stone-700 dark:text-stone-400">
          Chưa có dữ liệu bài viết để thống kê.
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
          {locations.map((loc, index) => {
            const name = loc.location || loc._id || 'Chưa rõ địa điểm';
            const postCount = loc.postCount ?? 0;
            const totalLikes = loc.totalLikes ?? 0;
            const percent = Math.round((postCount / maxPosts) * 100);

            return (
              <div key={name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-stone-900 dark:text-stone-100">
                    #{index + 1} {name}
                  </span>
                  <span className="text-xs text-stone-500 dark:text-stone-400">
                    {postCount} bài viết · {totalLikes} lượt thích
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminStatsPage;