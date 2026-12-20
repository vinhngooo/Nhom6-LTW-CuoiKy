import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import PostCard from '../../features/feed/PostCard.jsx';
import { clearActionError, fetchFeed, selectFeed } from '../../features/feed/feedSlice.js';
import useInfiniteScroll from '../../hooks/useInfiniteScroll.js';
import SuggestedUsers from '../../features/follows/SuggestedUsers';

// TV4 – Bảng tin: bài của những người mình theo dõi, mới nhất trước, cuộn vô hạn.
const FeedPage = () => {
  const dispatch = useDispatch();
  const { items, page, hasMore, status, error, actionError } = useSelector(selectFeed);

  const loading = status === 'loading' || status === 'loadingMore';
  const failed = status === 'failed';

  // Vào trang là tải lại trang 1 để thấy bài mới nhất (gọi trùng sẽ bị `condition` trong thunk chặn)
  useEffect(() => {
    dispatch(fetchFeed({ page: 1 }));
  }, [dispatch]);

  const loadMore = useCallback(() => dispatch(fetchFeed({ page: page + 1 })), [dispatch, page]);

  // Khi lỗi thì tạm ngắt observer, nếu không nó sẽ gọi lại liên tục; người dùng bấm "Thử lại" để tải tiếp
  const lastElementRef = useInfiniteScroll({ onLoadMore: loadMore, hasMore: hasMore && !failed, loading });

  const needLogin = failed && error?.status === 401;

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-4">
      <h1 className="font-display text-[32px] text-ink">Bảng tin</h1>

      <SuggestedUsers />

      {actionError && (
        <div role="alert" className="flex items-center justify-between rounded-[14px] border border-danger bg-surface px-4 py-2 text-sm text-danger">
          <span>{actionError}</span>
          <button type="button" onClick={() => dispatch(clearActionError())} aria-label="Đóng thông báo lỗi" className="font-bold">
            ×
          </button>
        </div>
      )}

      {status === 'loading' && items.length === 0 && (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="Đang tải bảng tin">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-48 animate-pulse rounded-[18px] bg-subtle" />
          ))}
        </div>
      )}

      {needLogin && (
        <p className="rounded-[18px] border border-dashed border-line p-6 text-center text-ink-soft">
          Bạn cần{' '}
          <Link to="/login" className="font-medium text-tint-ink hover:underline">
            đăng nhập
          </Link>{' '}
          để xem bảng tin.
        </p>
      )}

      {status === 'succeeded' && items.length === 0 && (
        <p className="rounded-[18px] border border-dashed border-line p-6 text-center text-ink-soft">
          Bảng tin đang trống. Hãy theo dõi vài người ở trang{' '}
          <Link to="/" className="font-medium text-tint-ink hover:underline">
            Khám phá
          </Link>{' '}
          để thấy bài viết của họ ở đây.
        </p>
      )}

      {items.map((post, index) => (
        <div key={post._id} ref={index === items.length - 1 ? lastElementRef : undefined}>
          <PostCard post={post} />
        </div>
      ))}

      {status === 'loadingMore' && <p className="text-center text-sm text-muted">Đang tải thêm...</p>}

      {failed && !needLogin && (
        <p role="alert" className="text-center text-sm text-danger">
          {error?.message}{' '}
          <button type="button" onClick={() => dispatch(fetchFeed({ page: items.length ? page + 1 : 1 }))} className="font-medium underline">
            Thử lại
          </button>
        </p>
      )}

      {status === 'succeeded' && !hasMore && items.length > 0 && (
        <p className="py-4 text-center text-sm text-muted">Bạn đã xem hết bài viết.</p>
      )}
    </section>
  );
};

export default FeedPage;
