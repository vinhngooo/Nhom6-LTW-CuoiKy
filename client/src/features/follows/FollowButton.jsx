import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import useFetch from '../../hooks/useFetch';
import api from '../../services/api';

// onChange(delta): để trang cha cập nhật số người theo dõi (+1 hoặc -1)
const FollowButton = ({ userId, onChange }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const isSelf = user && String(user.id) === String(userId);
  const { data, error } = useFetch(user && !isSelf ? `/follows/${userId}` : null);

  const [following, setFollowing] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data) setFollowing(data.following);
  }, [data]);

  // Không hiện nút trên trang của chính mình
  if (isSelf) return null;

  const handleClick = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    const next = !following;
    setFollowing(next); // cập nhật ngay cho mượt
    setBusy(true);
    try {
      if (next) await api.post('/follows', { userId });
      else await api.delete(`/follows/${userId}`);
      onChange?.(next ? 1 : -1);
    } catch {
      setFollowing(!next); // lỗi thì hoàn tác
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy || (user && data === null && !error)}
      className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition active:opacity-70 disabled:cursor-not-allowed disabled:opacity-60 ${
        following ? 'border border-line text-ink hover:bg-subtle' : 'bg-primary text-white hover:bg-primary-hover'
      }`}
    >
      {following ? 'Đang theo dõi' : 'Theo dõi'}
    </button>
  );
};

export default FollowButton;