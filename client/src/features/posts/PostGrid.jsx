import Button from '../../components/common/Button.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import PostTile from '../profile/PostTile.jsx';

const ErrorBlock = ({ message, onRetry }) => (
  <div className="flex flex-col items-center gap-3 py-6 text-center">
    <p role="alert" className="text-sm font-medium text-danger">
      {message}
    </p>
    <Button variant="outline" onClick={onRetry}>
      Thử lại
    </Button>
  </div>
);

const PostGrid = ({ list, empty }) => {
  const { items, hasMore, loading, error, loadMore, retry } = list;

  if (loading && items.length === 0) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" className="text-primary" />
      </div>
    );
  }

  if (error && items.length === 0) return <ErrorBlock message={error} onRetry={retry} />;

  if (items.length === 0) return empty;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((post) => (
          <PostTile key={post._id} post={post} />
        ))}
      </div>

      {loading && <Spinner size="lg" className="text-primary" />}
      {!loading && error && <ErrorBlock message={error} onRetry={retry} />}
      {!loading && !error && hasMore && (
        <Button variant="outline" onClick={loadMore}>
          Xem thêm
        </Button>
      )}
    </div>
  );
};

export default PostGrid;