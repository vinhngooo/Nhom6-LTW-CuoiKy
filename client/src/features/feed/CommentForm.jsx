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
      <p className="text-sm text-slate-500">
        <Link to="/login" className="font-medium text-brand-600 hover:underline">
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
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-600 dark:bg-slate-900"
        />
        <button
          type="submit"
          disabled={submitting || !content.trim()}
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Đang gửi...' : 'Gửi'}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-rose-600">
          {error}
        </p>
      )}
    </form>
  );
};

export default CommentForm;
