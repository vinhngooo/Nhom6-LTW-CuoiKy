import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatTimeAgo } from '../../utils/formatTime.js';
import Avatar from '../../components/common/Avatar.jsx';
import CommentSection from './CommentSection.jsx';
import LikeButton from './LikeButton.jsx';

// Thẻ bài viết trên bảng tin.
const PostCard = ({ post }) => {
  const [showComments, setShowComments] = useState(false);
  const authorId = post.author?._id ?? post.author;
  const authorName = post.author?.name || 'Người dùng';
  const authorAvatar = post.author?.avatar || '';
  const cover = post.images?.[0];
  const body = post.content ?? post.description;

  return (
    <article className="flex flex-col gap-3 rounded-[18px] border border-line bg-surface p-4">
      <header className="flex items-center gap-3">
        <Avatar name={authorName} src={authorAvatar} size={40} />
        <div className="min-w-0">
          <Link to={`/users/${authorId}`} className="font-semibold text-ink hover:underline">
            {authorName}
          </Link>
          <p className="text-xs text-muted">
            <time dateTime={post.createdAt}>{formatTimeAgo(post.createdAt)}</time>
            {post.location && ` · ${typeof post.location === 'string' ? post.location : (post.location.name ?? '')}`}
          </p>
        </div>
      </header>

      <div>
        {post.title && (
          <h2 className="text-lg font-semibold text-ink">
            <Link to={`/posts/${post._id}`} className="hover:underline">
              {post.title}
            </Link>
          </h2>
        )}
        {body && <p className="mt-1 line-clamp-4 break-words whitespace-pre-wrap text-ink-soft">{body}</p>}
      </div>

      {cover && (
        <Link to={`/posts/${post._id}`}>
          <img
            src={cover}
            alt={post.title ?? 'Ảnh bài viết'}
            loading="lazy"
            className="max-h-96 w-full rounded-lg object-cover"
          />
        </Link>
      )}

      <footer className="flex items-center gap-1">
        <LikeButton postId={post._id} liked={post.likedByMe} count={post.likeCount} />
        <button
          type="button"
          onClick={() => setShowComments((value) => !value)}
          aria-expanded={showComments}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:bg-subtle"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.6-.8L3 21l1.9-5.1A8.4 8.4 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z"
            />
          </svg>
          <span>{post.commentCount}</span>
        </button>
        <Link to={`/posts/${post._id}`} className="ml-auto text-sm font-medium text-tint-ink hover:underline">
          Xem chi tiết
        </Link>
      </footer>

      {showComments && <CommentSection postId={post._id} />}
    </article>
  );
};

export default memo(PostCard);
