import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Modal from '../../components/common/Modal.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { BackIcon, FlagIcon, MapIcon } from '../../components/common/icons.jsx';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import CommentSection from '../../features/feed/CommentSection.jsx';
import LikeButton from '../../features/feed/LikeButton.jsx';
import FollowButton from '../../features/follows/FollowButton.jsx';
import PostGallery from '../../features/posts/PostGallery.jsx';
import ReportModal from '../../features/reports/ReportModal.jsx';
import api from '../../services/api';
import { formatMoney, formatMonthYear } from '../../utils/formatNumber';
import { formatTimeAgo } from '../../utils/formatTime';

const EMPTY_CLASS = 'mx-auto mt-10 max-w-lg';

const ErrorView = ({ code, message, location, onRetry }) => {
  if (code === 400 || code === 404) {
    return (
      <EmptyState
        title="Không tìm thấy nhật ký"
        description="Nhật ký này không tồn tại hoặc đã bị xoá."
        className={EMPTY_CLASS}
        action={
          <Button as={Link} to="/">
            Về trang khám phá
          </Button>
        }
      />
    );
  }

  if (code === 401) {
    return (
      <EmptyState
        title="Đăng nhập để xem nhật ký này"
        description="Nhật ký này chỉ dành cho người theo dõi tác giả. Hãy đăng nhập để tiếp tục."
        className={EMPTY_CLASS}
        action={
          <Button as={Link} to="/login" state={{ from: location }}>
            Đăng nhập
          </Button>
        }
      />
    );
  }

  if (code === 403) {
    return (
      <EmptyState
        title="Không thể xem nhật ký này"
        description="Nhật ký này chỉ dành cho người theo dõi tác giả."
        className={EMPTY_CLASS}
        action={
          <Button as={Link} to="/">
            Về trang khám phá
          </Button>
        }
      />
    );
  }

  return (
    <EmptyState
      title="Không tải được nhật ký"
      description={message}
      className={EMPTY_CLASS}
      action={<Button onClick={onRetry}>Thử lại</Button>}
    />
  );
};

const PostDetailContent = ({ id }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [state, setState] = useState({ status: 'loading', post: null, code: 0, message: '' });
  const [attempt, setAttempt] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setState({ status: 'loading', post: null, code: 0, message: '' });
      try {
        const res = await api.get(`/posts/${id}`, { signal: controller.signal });
        setState({ status: 'ready', post: res.data.post, code: 0, message: '' });
      } catch (err) {
        if (controller.signal.aborted || err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
        setState({
          status: 'error',
          post: null,
          code: err.response?.status ?? 0,
          message: err.response?.data?.message || err.message,
        });
      }
    };

    load();
    return () => controller.abort();
  }, [id, attempt]);

  if (state.status === 'loading') {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" className="text-primary" />
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <ErrorView
        code={state.code}
        message={state.message}
        location={location}
        onRetry={() => setAttempt((count) => count + 1)}
      />
    );
  }

  const post = state.post;
  const author = post.author && typeof post.author === 'object' ? post.author : null;
  const authorId = author?._id ?? post.author;
  const isOwner = Boolean(user) && Boolean(authorId) && String(user.id) === String(authorId);
  const isAdmin = user?.role === 'admin';
  const canDelete = isOwner || isAdmin;
  const cost = Number(post.cost) > 0 ? formatMoney(post.cost) : 'Không ghi';

  const handleReportClick = () => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setReportOpen(true);
  };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/posts/${post._id}`);
      toast.success('Đã xoá nhật ký');
      navigate(isAdmin ? '/' : `/users/${user.id}`, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể xoá nhật ký, vui lòng thử lại');
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button as={Link} to="/" variant="text" icon={<BackIcon size={18} />}>
          Về khám phá
        </Button>

        {canDelete && (
          <div className="flex flex-wrap items-center gap-2">
            {isOwner && (
              <Button as={Link} to={`/posts/${post._id}/edit`} variant="outline" size="sm">
                Sửa
              </Button>
            )}
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="cursor-pointer rounded-full border border-danger px-3.5 py-1.5 text-xs font-medium text-danger transition hover:bg-subtle active:opacity-70"
            >
              Xoá
            </button>
          </div>
        )}
      </div>

      {post.hidden && (
        <div role="status" className="rounded-[14px] bg-tint px-4 py-3 text-sm font-medium text-tint-ink">
          Bài viết này đang bị ẩn do vi phạm
        </div>
      )}

      <header className="flex flex-col gap-4">
        {post.visibility === 'followers' && (
          <div>
            <span className="inline-block rounded-full bg-tint px-3 py-1 text-xs font-medium text-tint-ink">
              Chỉ người theo dõi
            </span>
          </div>
        )}

        <h1 className="font-display text-[32px] leading-tight text-ink sm:text-[40px]">{post.title}</h1>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={author?.name} src={author?.avatar} size={44} />
            <div className="min-w-0">
              {authorId ? (
                <Link to={`/users/${authorId}`} className="block truncate text-sm font-semibold text-ink hover:underline">
                  {author?.name || 'Thành viên Noma'}
                </Link>
              ) : (
                <span className="block truncate text-sm font-semibold text-ink">Người dùng ẩn danh</span>
              )}
              <p className="text-xs text-muted">
                <time dateTime={post.createdAt}>{formatTimeAgo(post.createdAt)}</time>
              </p>
            </div>
          </div>

          {authorId && <FollowButton userId={authorId} />}
        </div>
      </header>

      <PostGallery images={Array.isArray(post.images) ? post.images : []} title={post.title} />

      <div className="grid gap-4 rounded-[18px] border border-line bg-surface p-4 sm:grid-cols-3">
        <div>
          <p className="text-xs text-muted">Địa điểm</p>
          <Link
            to={`/search?location=${encodeURIComponent(post.location)}`}
            className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:underline"
          >
            <MapIcon size={16} />
            {post.location}
          </Link>
        </div>
        <div>
          <p className="text-xs text-muted">Ngày đi</p>
          <p className="mt-1 text-sm font-medium text-ink">{formatMonthYear(post.travelDate) || 'Không ghi'}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Chi phí</p>
          <p className="mt-1 text-sm font-medium text-ink">{cost}</p>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <p className="text-base leading-7 break-words whitespace-pre-wrap text-ink-soft">{post.content}</p>

        {Array.isArray(post.hashtags) && post.hashtags.length > 0 && (
          <ul className="flex flex-wrap gap-2">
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

      <div className="flex items-center justify-between border-y border-line py-2">
        <LikeButton postId={post._id} liked={post.likedByMe} count={post.likeCount} />
        {!isOwner && (
          <Button variant="text" icon={<FlagIcon size={16} />} onClick={handleReportClick}>
            Báo cáo
          </Button>
        )}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-ink">Bình luận</h2>
        <CommentSection postId={post._id} />
      </section>

      <ReportModal isOpen={reportOpen} onClose={() => setReportOpen(false)} postId={post._id} />

      <Modal
        open={deleteOpen}
        onClose={() => {
          if (!deleting) setDeleteOpen(false);
        }}
        title="Xoá nhật ký?"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteOpen(false)} disabled={deleting}>
              Huỷ
            </Button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex cursor-pointer items-center justify-center rounded-full bg-danger px-[18px] py-2.5 text-sm font-semibold text-white transition active:opacity-70 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleting ? 'Đang xoá...' : 'Xoá nhật ký'}
            </button>
          </>
        }
      >
        <p className="text-sm text-muted">Nhật ký, ảnh, lượt thích và bình luận của bài này sẽ bị xoá vĩnh viễn.</p>
      </Modal>
    </article>
  );
};

const PostDetailPage = () => {
  const { id } = useParams();
  return <PostDetailContent key={id} id={id} />;
};

export default PostDetailPage;