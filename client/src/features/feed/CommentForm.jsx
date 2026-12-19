import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import useCurrentUser from '../../hooks/useCurrentUser.js';
import { addComment } from './feedSlice.js';

const MAX_LENGTH = 1000;

// Dùng cho cả bình luận mới (parentComment = null) lẫn trả lời (parentComment = id bình luận gốc)
const CommentForm = ({ postId, parentComment = null, placeholder = 'Viết bình luận...', autoFocus = false, onDone }) => {
  const dispatch = useDispatch();
  const { isLoggedIn } = useCurrentUser();
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isLoggedIn) {
    return (
      <p className="text-sm text-muted">
        <Link to="/login" className="font-medium text-tint-ink hover:underline">
          Đăng nhập
        </Link>{' '}
        để bình luận.
      </p>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setError('');
    try {
      await dispatch(addComment({ postId, content: trimmed, parentComment })).unwrap();
      setContent('');
      onDone?.();
    } catch (err) {
      setError(err?.message ?? 'Không gửi được bình luận');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-1.5">
      <div className="flex gap-2">
        <input
          type="text"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={MAX_LENGTH}
          placeholder={placeholder}
          aria-label={placeholder}
          autoFocus={autoFocus}
          className="min-w-0 flex-1 rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/30"
        />
        <button
          type="submit"
          disabled={submitting || !content.trim()}
          className="cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Đang gửi...' : 'Gửi'}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  );
};

export default CommentForm;
