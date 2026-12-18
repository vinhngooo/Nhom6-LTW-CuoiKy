import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import PostForm from '../../features/posts/PostForm.jsx';
import useFetch from '../../hooks/useFetch';
import api from '../../services/api';

const PostEditContent = ({ id }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, loading, error } = useFetch(`/posts/${id}`);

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
        description={error ?? 'Nhật ký này không tồn tại.'}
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
  const authorId = post.author?._id ?? post.author;
  const userId = user?.id ?? user?._id;
  const isOwner = Boolean(userId && authorId) && String(userId) === String(authorId);

  if (!isOwner) {   
    return (
      <EmptyState
        title="Bạn không có quyền sửa bài này"
        description="Chỉ chủ bài viết mới được chỉnh sửa nội dung."
        className="mx-auto mt-10 max-w-lg"
        action={
          <Button as={Link} to={`/posts/${post._id}`}>
            Xem nhật ký
          </Button>
        }
      />
    );
  }

  const handleSubmit = async (formData) => {
    await api.put(`/posts/${post._id}`, formData);
    toast.success('Đã cập nhật nhật ký');
    navigate(`/posts/${post._id}`);
  };

  return (
    <section className="mx-auto w-full max-w-2xl">
      <h1 className="font-display text-[32px] text-ink">Sửa nhật ký</h1>
      <p className="mt-1.5 mb-6 text-sm text-muted">Cập nhật nội dung, ảnh và chế độ hiển thị.</p>
      <PostForm initialPost={post} submitLabel="Lưu thay đổi" onSubmit={handleSubmit} />
    </section>
  );
};

const PostEditPage = () => {
  const { id } = useParams();
  return <PostEditContent key={id} id={id} />;
};

export default PostEditPage;