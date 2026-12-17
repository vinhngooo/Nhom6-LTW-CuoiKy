import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const RegisterPage = () => {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Tên tối thiểu 2 ký tự';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Email không hợp lệ';
    if (form.password.length < 6) next.password = 'Mật khẩu tối thiểu 6 ký tự';
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Mật khẩu nhập lại không khớp';
    }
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
      await register(form.name.trim(), form.email, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      const details = err.response?.data?.details;
      if (Array.isArray(details) && details.length > 0) {
        setErrors(Object.fromEntries(details.map((d) => [d.field, d.message])));
      } else {
        setServerError(err.response?.data?.message || 'Đăng ký thất bại');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fields = [
    { name: 'name', label: 'Tên hiển thị', type: 'text' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'password', label: 'Mật khẩu', type: 'password' },
    { name: 'confirmPassword', label: 'Nhập lại mật khẩu', type: 'password' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <h1 className="font-display text-2xl font-semibold text-ink">Đăng ký</h1>

      {serverError && <p className="text-sm text-danger">{serverError}</p>}

      {fields.map(({ name, label, type }) => (
        <div key={name}>
          <label htmlFor={name} className="block text-sm font-semibold text-ink">{label}</label>
          <input
            id={name}
            name={name}
            type={type}
            value={form[name]}
            onChange={handleChange}
            className="mt-1.5 w-full rounded-full border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-2 focus:outline-primary"
          />
          {errors[name] && <p className="mt-1 text-sm text-danger">{errors[name]}</p>}
        </div>
      ))}

      <button
        type="submit"
        disabled={submitting}
        className="w-full cursor-pointer rounded-full bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký'}
      </button>

      <p className="text-center text-sm text-muted">
        Đã có tài khoản? <Link to="/login" className="font-semibold text-tint-ink hover:underline">Đăng nhập</Link>
      </p>
    </form>
  );
};

export default RegisterPage;