import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatTimeAgo, getDisplayName, getImageUrl, getInitial } from '../../utils/format.js';
import CommentSection from './CommentSection.jsx';
import LikeButton from './LikeButton.jsx';

// Thẻ bài viết trên bảng tin.
// Đọc các field của model Post (TV3): title, content, images[], location, createdAt.
// Nếu TV3 đặt tên khác (vd. `description`), chỉ cần sửa trong file này.
const PostCard = ({ post }) => {
  const [showComments, setShowComments] = useState(false);
  const authorId = post.author?._id ?? post.author;
  const cover = getImageUrl(post.images?.[0]);
  const body = post.content ?? post.description;

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
      <header className="flex items-center gap-3">
        <div
          className="flex size-10 items-center justify-center rounded-full bg-brand-50 font-semibold text-brand-700"
          aria-hidden="true"
        >
          {getInitial(post.author)}
        </div>
        <div className="min-w-0">
          <Link to={`/users/${authorId}`} className="font-semibold hover:underline">
            {getDisplayName(post.author)}
          </Link>
          <p className="text-xs text-slate-500">
            <time dateTime={post.createdAt}>{formatTimeAgo(post.createdAt)}</time>
            {post.location && ` · ${typeof post.location === 'string' ? post.location : (post.location.name ?? '')}`}
          </p>
        </div>
      </header>

      <div>
        {post.title && (
          <h2 className="text-lg font-semibold">
            <Link to={`/posts/${post._id}`} className="hover:underline">
              {post.title}
            </Link>
          </h2>
        )}
        {body && <p className="mt-1 line-clamp-4 break-words whitespace-pre-wrap text-slate-700 dark:text-slate-300">{body}</p>}
      </div>

      {cover && (
        <Link to={`/posts/${post._id}`}>
          <img src={cover} alt={post.title ?? 'Ảnh bài viết'} loading="lazy" className="max-h-96 w-full rounded-lg object-cover" />
        </Link>
      )}

      <footer className="flex items-center gap-1">
        <LikeButton postId={post._id} liked={post.likedByMe} count={post.likeCount} />
        <button
          type="button"
          onClick={() => setShowComments((value) => !value)}
          aria-expanded={showComments}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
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
        <Link to={`/posts/${post._id}`} className="ml-auto text-sm font-medium text-brand-600 hover:underline">
          Xem chi tiết
        </Link>
      </footer>

      {showComments && <CommentSection postId={post._id} />}
    </article>
  );
};

export default memo(PostCard);
