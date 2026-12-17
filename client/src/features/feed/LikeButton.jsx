import { useDispatch, useSelector } from 'react-redux';
import { selectLikeOf, toggleLike } from './feedSlice.js';
import { useToast } from '../../contexts/ToastContext';
import useCurrentUser from '../../hooks/useCurrentUser.js';

const LikeButton = ({ postId, liked = false, count = 0 }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { isLoggedIn } = useCurrentUser();
  const override = useSelector(selectLikeOf(postId));

  const isLiked = override?.liked ?? liked;
  const likeCount = override?.likeCount ?? count ?? 0;

  const handleClick = async () => {
    if (!isLoggedIn) {
      toast.info('Vui lòng đăng nhập để thích bài viết');
      return;
    }
    const result = await dispatch(toggleLike({ postId, liked: isLiked, likeCount }));
    if (toggleLike.rejected.match(result)) {
      toast.error(result.payload?.message || 'Thao tác thất bại');
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors hover:bg-subtle ${
        isLiked ? 'text-danger' : 'text-ink-soft'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill={isLiked ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        />
      </svg>
      <span>{likeCount}</span>
    </button>
  );
};

export default LikeButton;
