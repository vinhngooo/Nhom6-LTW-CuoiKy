import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import useCurrentUser from '../../hooks/useCurrentUser.js';
import { formatTimeAgo } from '../../utils/formatTime.js';
import Avatar from '../../components/common/Avatar.jsx';
import CommentForm from './CommentForm.jsx';
import { deleteComment } from './feedSlice.js';

// Một bình luận. Bình luận gốc có thể có `replies`; câu trả lời (isReply) không có nút "Trả lời" (chỉ 1 cấp).
const CommentItem = ({ comment, postId, replies = [], isReply = false }) => {
  const dispatch = useDispatch();
  const { userId, isAdmin, isLoggedIn } = useCurrentUser();
  const [replying, setReplying] = useState(false);

  const authorId = String(comment.author?._id ?? comment.author);
  const authorName = comment.author?.name || 'Người dùng';
  const authorAvatar = comment.author?.avatar || '';
  const canDelete = isLoggedIn && (authorId === userId || isAdmin);

  const handleDelete = () => {
    const message = isReply ? 'Xóa câu trả lời này?' : 'Xóa bình luận này? Các câu trả lời cũng sẽ bị xóa.';
    if (window.confirm(message)) dispatch(deleteComment({ postId, commentId: comment._id }));
  };

  return (
    <li className="flex gap-2.5">
      <Avatar name={authorName} src={authorAvatar} size={32} />

      <div className="min-w-0 flex-1">
        <div className="rounded-[18px] bg-subtle px-3 py-2">
          <Link to={`/users/${authorId}`} className="text-sm font-semibold text-ink hover:underline">
            {authorName}
          </Link>
          <p className="text-sm break-words whitespace-pre-wrap text-ink">{comment.content}</p>
        </div>

        <div className="mt-1 flex items-center gap-3 px-1 text-xs text-muted">
          <time dateTime={comment.createdAt}>{formatTimeAgo(comment.createdAt)}</time>
          {!isReply && isLoggedIn && (
            <button type="button" onClick={() => setReplying((value) => !value)} className="font-medium hover:text-tint-ink">
              Trả lời
            </button>
          )}
          {canDelete && (
            <button type="button" onClick={handleDelete} className="font-medium hover:text-danger">
              Xóa
            </button>
          )}
        </div>

        {replying && (
          <div className="mt-2">
            <CommentForm
              postId={postId}
              parentComment={comment._id}
              placeholder={`Trả lời ${authorName}...`}
              autoFocus
              onDone={() => setReplying(false)}
            />
          </div>
        )}

        {replies.length > 0 && (
          <ul className="mt-2 flex flex-col gap-2">
            {replies.map((reply) => (
              <CommentItem key={reply._id} comment={reply} postId={postId} isReply />
            ))}
          </ul>
        )}
      </div>
    </li>
  );
};

export default CommentItem;
