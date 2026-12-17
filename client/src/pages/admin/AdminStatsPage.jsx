import { useEffect, useState } from 'react';
import api from '../../services/api.js';
import EmptyState from '../../components/common/EmptyState.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { ChartIcon } from '../../components/common/icons.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';

const AdminStatsPage = () => {
  const toast = useToast();
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/stats/locations');
        setLocations(res.data.locations || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Không thể tải thống kê địa điểm.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [toast]);

  const maxPosts = Math.max(...locations.map((item) => item.postCount || 0), 1);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">
          Thống kê Top địa điểm
        </h1>
        <p className="text-sm text-muted">
          Các địa điểm du lịch có nhiều bài viết và lượt thích nhất trên Noma
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="md" />
        </div>
      ) : locations.length === 0 ? (
        <EmptyState
          icon={<ChartIcon size={32} />}
          title="Chưa có dữ liệu thống kê"
          description="Khi có bài viết được đăng tải, bảng xếp hạng địa điểm sẽ hiện ở đây."
        />
      ) : (
        <div className="space-y-4 rounded-[18px] border border-line bg-surface p-5">
          {locations.map((loc, index) => {
            const name = loc.location || 'Chưa rõ địa điểm';
            const postCount = loc.postCount ?? 0;
            const totalLikes = loc.totalLikes ?? 0;
            const percent = Math.round((postCount / maxPosts) * 100);

            return (
              <div key={name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">
                    #{index + 1} {name}
                  </span>
                  <span className="text-xs text-muted">
                    {postCount} bài viết · {totalLikes} lượt thích
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-subtle">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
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