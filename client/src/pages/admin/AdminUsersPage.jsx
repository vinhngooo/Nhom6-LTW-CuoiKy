import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api.js';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState('');
  const [error, setError] = useState('');

  const fetchUsers = useCallback(async (keyword = '') => {
    try {
      setLoading(true);
      setError('');
      const params = keyword.trim() ? { search: keyword.trim() } : {};
      const res = await api.get('/admin/users', { params });
      const payload = res.data?.data ?? res.data;
      const list = payload?.items ?? payload?.users ?? (Array.isArray(payload) ? payload : []);
      setUsers(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách người dùng.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers('');
  }, [fetchUsers]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(search);
  };

  const handleToggleLock = async (userId) => {
    try {
      setTogglingId(userId);
      setError('');
      await api.patch(`/admin/users/${userId}/lock`);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId
            ? { ...u, status: u.status === 'locked' ? 'active' : 'locked' }
            : u
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể cập nhật trạng thái tài khoản.');
    } finally {
      setTogglingId('');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">Quản lý người dùng</h1>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Tìm kiếm và khóa/mở khóa tài khoản vi phạm
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc email..."
            className="w-56 rounded-lg border border-stone-300 bg-transparent px-3 py-1.5 text-sm text-stone-900 outline-none focus:border-stone-500 dark:border-stone-700 dark:text-stone-100"
          />
          <button
            type="submit"
            className="rounded-lg bg-stone-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200"
          >
            Tìm
          </button>
        </form>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-stone-500">Đang tải danh sách...</div>
      ) : users.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 py-14 text-center text-sm text-stone-500 dark:border-stone-700 dark:text-stone-400">
          Không tìm thấy người dùng nào.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500 dark:border-stone-800 dark:bg-stone-800/60 dark:text-stone-400">
              <tr>
                <th className="px-4 py-3">Người dùng</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
              {users.map((u) => {
                const isLocked = u.status === 'locked';
                const isAdmin = u.role === 'admin';

                return (
                  <tr key={u._id} className="hover:bg-stone-50 dark:hover:bg-stone-800/40">
                    <td className="px-4 py-3 font-medium text-stone-900 dark:text-stone-100">
                      {u.fullName || u.username}
                    </td>
                    <td className="px-4 py-3 text-stone-600 dark:text-stone-400">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300">
                        {u.role || 'user'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          isLocked
                            ? 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                        }`}
                      >
                        {isLocked ? 'Đang bị khóa' : 'Hoạt động'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isAdmin ? (
                        <span className="text-xs text-stone-400">Quản trị viên</span>
                      ) : (
                        <button
                          type="button"
                          disabled={togglingId === u._id}
                          onClick={() => handleToggleLock(u._id)}
                          className={`rounded-lg px-3 py-1 text-xs font-medium transition disabled:opacity-50 ${
                            isLocked
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'bg-red-600 text-white hover:bg-red-700'
                          }`}
                        >
                          {isLocked ? 'Mở khóa' : 'Khóa'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;