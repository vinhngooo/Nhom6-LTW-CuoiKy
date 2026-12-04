import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
  resolved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
  dismissed: 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
};

const STATUS_LABEL = {
  pending: 'Chờ xử lý',
  resolved: 'Đã xử lý (Ẩn bài)',
  dismissed: 'Đã bỏ qua',
};

const AdminReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState('');
  const [error, setError] = useState('');

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = statusFilter === 'all' ? {} : { status: statusFilter };
      const res = await api.get('/admin/reports', { params });
      const payload = res.data?.data ?? res.data;
      const list = payload?.items ?? payload?.reports ?? (Array.isArray(payload) ? payload : []);
      setReports(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách báo cáo.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleResolve = async (reportId, status, hidePost = true) => {
    try {
      setProcessingId(reportId);
      setError('');
      await api.patch(`/admin/reports/${reportId}`, { status, hidePost });
      await fetchReports();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể xử lý báo cáo.');
    } finally {
      setProcessingId('');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">Quản lý báo cáo</h1>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Kiểm duyệt bài viết bị người dùng báo cáo vi phạm
          </p>
        </div>

        <div className="flex gap-2">
          {[
            { key: 'pending', label: 'Chờ xử lý' },
            { key: 'resolved', label: 'Đã xử lý' },
            { key: 'dismissed', label: 'Đã bỏ qua' },
            { key: 'all', label: 'Tất cả' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                statusFilter === tab.key
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                  : 'border border-stone-300 text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-stone-500">Đang tải báo cáo...</div>
      ) : reports.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 py-14 text-center text-sm text-stone-500 dark:border-stone-700 dark:text-stone-400">
          Không có báo cáo nào trong mục này.
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => {
            const reporterName = report.reporter?.fullName || report.reporter?.username || 'Ẩn danh';
            const postId = typeof report.post === 'object' ? report.post?._id : report.post;
            const postTitle = report.post?.title || report.post?.caption || `Bài viết #${postId || ''}`;

            return (
              <div
                key={report._id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        STATUS_BADGE[report.status] || STATUS_BADGE.pending
                      }`}
                    >
                      {STATUS_LABEL[report.status] || report.status}
                    </span>
                    <span className="text-xs text-stone-500 dark:text-stone-400">
                      Người báo cáo: <strong className="text-stone-700 dark:text-stone-300">{reporterName}</strong>
                    </span>
                  </div>

                  <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
                    Lý do: {report.reason}
                  </p>

                  {postId && (
                    <Link
                      to={`/posts/${postId}`}
                      className="inline-block text-xs text-amber-700 hover:underline dark:text-amber-400"
                    >
                      Xem bài viết: {postTitle} →
                    </Link>
                  )}
                </div>

                {report.status === 'pending' && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      disabled={processingId === report._id}
                      onClick={() => handleResolve(report._id, 'resolved', true)}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
                    >
                      Vi phạm & Ẩn bài
                    </button>
                    <button
                      type="button"
                      disabled={processingId === report._id}
                      onClick={() => handleResolve(report._id, 'dismissed', false)}
                      className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100 disabled:opacity-50 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
                    >
                      Bỏ qua
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminReportsPage;