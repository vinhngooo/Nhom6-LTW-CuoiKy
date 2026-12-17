import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import useFetch from '../../hooks/useFetch';
import api from '../../services/api';
import { assetUrl } from '../../utils/assetUrl';
import { formatCount } from '../../utils/formatNumber';

const PinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const WalletIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 7H5a2 2 0 0 1 0-4h13v4" />
    <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
    <path d="M21 12h-4a2 2 0 0 0 0 4h4v-4Z" />
  </svg>
);

const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('vi-VN');
};

const formatCost = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return 'Không ghi';
  return `${new Intl.NumberFormat('vi-VN').format(amount)} đ`;
};

const PostDetailContent = ({ id }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, loading, error } = useFetch(`/posts/${id}`);
  const [activeImage, setActiveImage] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" className="text-primary" />
      </div>
    );
  }

  if (error || !data?.post) {
    return (
      <EmptyState
        title="Không mở được nhật ký"
        description={error ?? 'Nhật ký này không tồn tại hoặc bạn không có quyền xem.'}
        className="mx-auto mt-10 max-w-lg"
        action={
          <Button as={Link} to="/">
            Về trang khám phá
          </Button>
        }
      />
    );
  }

  const post = data.post;
  const images = Array.isArray(post.images) ? post.images : [];
  const safeIndex = activeImage < images.length ? activeImage : 0;
  const author = typeof post.author === 'object' && post.author !== null ? post.author : null;
  const authorId = author?._id ?? post.author;
  const userId = user?.id ?? user?._id;
  const isOwner = Boolean(userId && authorId) && String(userId) === String(authorId);
  const canDelete = isOwner || user?.role === 'admin';
  const travelDateText = formatDate(post.travelDate);
  const createdAtText = formatDate(post.createdAt);

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/posts/${post._id}`);
      toast.success('Đã xoá bài viết');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể xoá bài viết, vui lòng thử lại');
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="text-sm font-medium text-muted transition hover:text-ink">
          ← Về khám phá
        </Link>

        {canDelete && (
          <div className="flex flex-wrap items-center gap-2">
            {isOwner && !confirmDelete && (
              <Button as={Link} to={`/posts/${post._id}/edit`} variant="outline">
                Sửa bài
              </Button>
            )}
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="cursor-pointer rounded-full border border-danger/40 px-4 py-2 text-sm font-medium text-danger transition hover:bg-subtle active:opacity-70"
              >
                Xoá bài
              </button>
            ) : (
              <>
                <span className="text-xs text-muted">Xoá vĩnh viễn bài này?</span>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDelete}
                  className="cursor-pointer rounded-full border border-danger px-4 py-2 text-sm font-medium text-danger transition hover:bg-subtle active:opacity-70 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deleting ? 'Đang xoá...' : 'Xác nhận xoá'}
                </button>
                <Button variant="outline" onClick={() => setConfirmDelete(false)} disabled={deleting}>
                  Huỷ
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      <header className="flex flex-col gap-4">
        {(post.visibility === 'followers' || post.hidden) && (
          <div className="flex flex-wrap items-center gap-2">
            {post.visibility === 'followers' && (
              <span className="rounded-full bg-tint px-3 py-1 text-xs font-medium text-tint-ink">
                Chỉ người theo dõi
              </span>
            )}
            {post.hidden && (
              <span className="rounded-full bg-subtle px-3 py-1 text-xs font-medium text-danger">
                Đang bị ẩn
              </span>
            )}
          </div>
        )}

        <h1 className="font-display text-[32px] leading-tight text-ink">{post.title}</h1>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {authorId ? (
            <Link to={`/users/${authorId}`} className="group flex items-center gap-3">
              {author?.avatar ? (
                <img
                  src={assetUrl(author.avatar)}
                  alt={author?.name || 'Tác giả'}
                  className="size-10 rounded-full border border-line object-cover"
                />
              ) : (
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-tint text-sm font-semibold text-tint-ink">
                  {(author?.name || '?').slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-ink group-hover:underline">
                  {author?.name || 'Thành viên Noma'}
                </span>
                {createdAtText && <span className="text-xs text-muted">Đăng ngày {createdAtText}</span>}
              </div>
            </Link>
          ) : (
            <span className="text-sm text-muted">Thành viên Noma</span>
          )}

          <div className="flex items-center gap-4 text-xs font-medium text-muted">
            <span>{formatCount(post.likeCount ?? 0)} lượt thích</span>
            <span>{formatCount(post.commentCount ?? 0)} bình luận</span>
          </div>
        </div>
      </header>

      {images.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="overflow-hidden rounded-[18px] border border-line bg-subtle">
            <img
              src={assetUrl(images[safeIndex])}
              alt={post.title}
              className="max-h-[520px] w-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {images.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`Xem ảnh ${index + 1}`}
                  className={`cursor-pointer overflow-hidden rounded-[12px] border transition active:opacity-70 ${
                    index === safeIndex ? 'border-primary ring-2 ring-primary/30' : 'border-line opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={assetUrl(src)} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid gap-3 rounded-[18px] border border-line bg-surface p-4 sm:grid-cols-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 text-tint-ink"><PinIcon /></span>
          <div>
            <p className="text-xs text-muted">Địa điểm</p>
            <p className="text-sm font-medium text-ink">{post.location}</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 text-tint-ink"><CalendarIcon /></span>
          <div>
            <p className="text-xs text-muted">Ngày đi</p>
            <p className="text-sm font-medium text-ink">{travelDateText || 'Không ghi'}</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 text-tint-ink"><WalletIcon /></span>
          <div>
            <p className="text-xs text-muted">Chi phí</p>
            <p className="text-sm font-medium text-ink">{formatCost(post.cost)}</p>
          </div>
        </div>
      </div>

      <div className="rounded-[18px] border border-line bg-surface p-5 sm:p-6">
        <p className="whitespace-pre-line text-sm leading-7 text-ink-soft sm:text-base">{post.content}</p>

        {Array.isArray(post.hashtags) && post.hashtags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {post.hashtags.map((tag) => (
              <li key={tag}>
                <Link
                  to={`/search?hashtag=${encodeURIComponent(tag)}`}
                  className="inline-block rounded-full bg-tint px-3 py-1.5 text-xs font-medium text-tint-ink transition hover:bg-subtle"
                >
                  #{tag}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* TV4 có thể gắn LikeButton và CommentSection tại đây */}
    </article>
  );
};

const PostDetailPage = () => {
  const { id } = useParams();
  return <PostDetailContent key={id} id={id} />;
};

export default PostDetailPage;