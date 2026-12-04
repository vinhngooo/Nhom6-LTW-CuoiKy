import { Link } from 'react-router-dom';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import PostTile from './PostTile.jsx';

const BookIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
  </svg>
);

// Lưới nhật ký 3 cột như Figma, có nút "Xem thêm"
const ProfilePostGrid = ({ posts, isMe }) => {
  const { items, hasMore, loading, error, loadMore } = posts;

  if (error && items.length === 0) {
    return <EmptyState icon={<BookIcon />} title="Không tải được nhật ký" description={error} />;
  }

  if (!loading && items.length === 0) {
    return isMe ? (
      <EmptyState
        icon={<BookIcon />}
        title="Bạn chưa có nhật ký nào"
        description="Ghi lại chuyến đi đầu tiên của bạn nhé."
        action={
          <Button as={Link} to="/posts/new">
            Viết nhật ký
          </Button>
        }
      />
    ) : (
      <EmptyState icon={<BookIcon />} title="Chưa có nhật ký nào" description="Người này chưa đăng nhật ký nào bạn xem được." />
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((post) => (
          <PostTile key={post._id} post={post} />
        ))}
      </div>

      {loading && <Spinner size="lg" className="text-desert-500" />}
      {!loading && hasMore && (
        <Button variant="outline" onClick={loadMore}>
          Xem thêm
        </Button>
      )}
    </div>
  );
};

export default ProfilePostGrid;
