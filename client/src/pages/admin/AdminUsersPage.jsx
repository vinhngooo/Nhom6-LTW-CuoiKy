import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api.js';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { UsersIcon } from '../../components/common/icons.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';

const ROLE_LABEL = {
  member: 'Thành viên',
  admin: 'Quản trị',
};

const AdminUsersPage = () => {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState('');

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (keyword.trim()) params.search = keyword.trim();

      const res = await api.get('/admin/users', { params });
      setUsers(res.data.items || []);
      setTotalPages(res.data.pagination?.totalPages ?? 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể tải danh sách người dùng.');
    } finally {
      setLoading(false);
    }
  }, [page, keyword, toast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setKeyword(searchInput);
  };

  const handleToggleLock = async (userId) => {
    try {
      setTogglingId(userId);
      const res = await api.patch(`/admin/users/${userId}/lock`);
      const updatedUser = res.data.user;
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId
            ? { ...u, status: updatedUser?.status ?? (u.status === 'locked' ? 'active' : 'locked') }
            : u
        )
      );
      toast.success(res.data.message || 'Đã cập nhật trạng thái tài khoản');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể cập nhật trạng thái tài khoản.');
    } finally {
      setTogglingId('');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Quản lý người dùng</h1>
          <p className="text-sm text-muted">
            Tìm kiếm và khóa/mở khóa tài khoản vi phạm
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo tên hoặc email..."
            className="w-56 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm text-ink outline-none placeholder:text-muted focus:border-primary"
          />
          <Button type="submit" variant="primary" size="sm">
            Tìm
          </Button>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="md" />
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={<UsersIcon size={32} />}
          title="Không tìm thấy người dùng"
          description="Thử tìm kiếm với từ khóa tên hoặc email khác."
        />
      ) : (
        <div className="overflow-x-auto rounded-[18px] border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-subtle text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Người dùng</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => {
                const isLocked = u.status === 'locked';
                const isAdmin = u.role === 'admin';

                return (
                  <tr key={u._id} className="transition hover:bg-subtle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={u.name} src={u.avatar} size={32} />
                        <span className="font-medium text-ink">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-ink-soft">
                        {ROLE_LABEL[u.role] || u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          isLocked
                            ? 'border border-danger text-danger'
                            : 'bg-tint text-tint-ink'
                        }`}
                      >
                        {isLocked ? 'Đang bị khóa' : 'Hoạt động'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isAdmin ? (
                        <span className="text-xs text-muted">Quản trị viên</span>
                      ) : (
                        <Button
                          variant={isLocked ? 'primary' : 'outline'}
                          size="sm"
                          loading={togglingId === u._id}
                          onClick={() => handleToggleLock(u._id)}
                        >
                          {isLocked ? 'Mở khóa' : 'Khóa'}
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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

export default AdminUsersPage;