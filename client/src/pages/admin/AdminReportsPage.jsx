import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { FlagIcon } from '../../components/common/icons.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';

const STATUS_BADGE = {
  pending: 'bg-tint text-tint-ink',
  resolved: 'bg-primary text-white',
  rejected: 'bg-subtle text-muted',
};

const STATUS_LABEL = {
  pending: 'Chờ xử lý',
  resolved: 'Đã xử lý',
  rejected: 'Đã bỏ qua',
};

const TABS = [
  { key: 'pending', label: 'Chờ xử lý' },
  { key: 'resolved', label: 'Đã xử lý' },
  { key: 'rejected', label: 'Đã bỏ qua' },
  { key: 'all', label: 'Tất cả' },
];

const AdminReportsPage = () => {
  const toast = useToast();
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState('');

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (statusFilter !== 'all') params.status = statusFilter;

      const res = await api.get('/admin/reports', { params });
      const total = Math.max(1, res.data.pagination?.totalPages ?? 1);
      if (page > total) {
        setPage(total);
        return;
      }
      setReports(res.data.items || []);
      setTotalPages(total);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể tải danh sách báo cáo.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page, toast]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleChangeTab = (key) => {
    setStatusFilter(key);
    setPage(1);
  };

  const handleResolve = async (reportId, status, hidePost = false) => {
    try {
      setProcessingId(reportId);
      await api.patch(`/admin/reports/${reportId}`, { status, hidePost });
      toast.success(status === 'resolved' ? 'Đã xử lý báo cáo' : 'Đã bỏ qua báo cáo');
      await fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể xử lý báo cáo.');
    } finally {
      setProcessingId('');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Quản lý báo cáo</h1>
          <p className="text-sm text-muted">
            Kiểm duyệt bài viết bị người dùng báo cáo vi phạm
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <Button
              key={tab.key}
              variant={statusFilter === tab.key ? 'primary' : 'outline'}
              size="sm"
              onClick={() => handleChangeTab(tab.key)}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="md" />
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={<FlagIcon size={32} />}
          title="Không có báo cáo nào"
          description="Hiện chưa có báo cáo vi phạm nào trong mục này."
        />
      ) : (
        <div className="space-y-3">
          {reports.map((report) => {
            const reporterName = report.reporter?.name || 'Người dùng';
            const post = report.post;

            return (
              <div
                key={report._id}
                className="flex flex-col justify-between gap-4 rounded-[18px] border border-line bg-surface p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        STATUS_BADGE[report.status] || STATUS_BADGE.pending
                      }`}
                    >
                      {STATUS_LABEL[report.status] || report.status}
                    </span>

                    {post?.hidden && (
                      <span className="rounded-full border border-danger px-2.5 py-0.5 text-xs font-medium text-danger">
                        Đang ẩn
                      </span>
                    )}

                    <div className="flex items-center gap-1.5 text-xs text-muted">
                      <Avatar name={reporterName} src={report.reporter?.avatar} size={24} />
                      <span>
                        Báo cáo bởi <strong className="text-ink">{reporterName}</strong>
                      </span>
                    </div>
                  </div>

                  <p className="text-sm font-medium text-ink">Lý do: {report.reason}</p>

                  {post ? (
                    <Link
                      to={`/posts/${post._id}`}
                      className="inline-block text-xs font-medium text-tint-ink hover:underline"
                    >
                      Xem bài viết: {post.title || `#${post._id}`} →
                    </Link>
                  ) : (
                    <p className="text-xs italic text-muted">Bài viết đã bị xoá</p>
                  )}
                </div>

                {report.status === 'pending' && (
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {post && (
                      <Button
                        variant="primary"
                        size="sm"
                        loading={processingId === report._id}
                        onClick={() => handleResolve(report._id, 'resolved', true)}
                      >
                        Vi phạm & Ẩn bài
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={processingId === report._id}
                      onClick={() => handleResolve(report._id, 'rejected', false)}
                    >
                      Bỏ qua
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => p - 1)}
          >
            Trang trước
          </Button>
          <span className="text-sm text-muted">
            Trang {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Trang sau
          </Button>
        </div>
      )}
    </div>
  );
};

export default AdminReportsPage;