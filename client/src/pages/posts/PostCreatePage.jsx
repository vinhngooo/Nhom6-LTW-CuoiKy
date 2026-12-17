import { useNavigate } from 'react-router-dom';
import { useToast } from '../../contexts/ToastContext';
import PostForm from '../../features/posts/PostForm.jsx';
import api from '../../services/api';

const PostCreatePage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (formData) => {
    const res = await api.post('/posts', formData);
    toast.success('Đã đăng nhật ký');
    navigate(`/posts/${res.data.post._id}`);
  };

  return (
    <section className="mx-auto w-full max-w-2xl">
      <h1 className="font-display text-[32px] text-ink">Viết nhật ký</h1>
      <p className="mt-1.5 mb-6 text-sm text-muted">Chia sẻ chuyến đi của bạn với mọi người.</p>
      <PostForm submitLabel="Đăng bài" onSubmit={handleSubmit} />
    </section>
  );
};

export default PostCreatePage;