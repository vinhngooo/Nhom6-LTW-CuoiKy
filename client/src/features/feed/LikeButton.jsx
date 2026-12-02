import { memo, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import useCurrentUser from '../../hooks/useCurrentUser.js';
import { toggleLike } from './feedSlice.js';

// Nút thích: giao diện đổi NGAY khi bấm (optimistic update trong feedSlice), lỗi thì tự hoàn tác.
const LikeButton = ({ postId, liked, count }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoggedIn } = useCurrentUser();

  // useCallback giữ hàm xử lý ổn định giữa các lần render để React.memo không render lại thừa
  const handleClick = useCallback(() => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    dispatch(toggleLike({ postId, liked }));
  }, [dispatch, navigate, isLoggedIn, postId, liked]);

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={liked}
      aria-label={liked ? 'Bỏ thích' : 'Thích'}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 ${
        liked ? 'text-rose-600' : 'text-slate-600 dark:text-slate-300'
      }`}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733C11.285 4.876 9.623 3.75 7.688 3.75 5.099 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
        />
      </svg>
      <span>{count}</span>
    </button>
  );
};

export default memo(LikeButton);
