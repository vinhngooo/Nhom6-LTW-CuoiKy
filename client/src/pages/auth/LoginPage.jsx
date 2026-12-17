import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const LoginPage = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Đã đăng nhập thì không cần ở trang này
  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const next = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Email không hợp lệ';
    if (!form.password) next.password = 'Vui lòng nhập mật khẩu';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError('');
    try {
      await login(form.email, form.password);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      const details = err.response?.data?.details;
      if (Array.isArray(details) && details.length > 0) {
        // Lỗi theo từng trường: hiện dưới đúng ô
        setErrors(Object.fromEntries(details.map((d) => [d.field, d.message])));
      } else {
        setServerError(err.response?.data?.message || 'Đăng nhập thất bại');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <h1 className="font-display text-2xl font-semibold text-ink">Đăng nhập</h1>

      {serverError && <p className="text-sm text-danger">{serverError}</p>}

      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-ink">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          className="mt-1.5 w-full rounded-full border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-2 focus:outline-primary"
        />
        {errors.email && <p className="mt-1 text-sm text-danger">{errors.email}</p>}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-semibold text-ink">Mật khẩu</label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          className="mt-1.5 w-full rounded-full border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-2 focus:outline-primary"
        />
        {errors.password && <p className="mt-1 text-sm text-danger">{errors.password}</p>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full cursor-pointer rounded-full bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
      </button>

      <p className="text-center text-sm text-muted">
        Chưa có tài khoản? <Link to="/register" className="font-semibold text-tint-ink hover:underline">Đăng ký</Link>
      </p>
    </form>
  );
};

export default LoginPage;