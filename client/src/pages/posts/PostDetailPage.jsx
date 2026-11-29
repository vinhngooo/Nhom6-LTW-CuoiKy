import { useParams } from 'react-router-dom';
import PagePlaceholder from '../../components/PagePlaceholder.jsx';

const PostDetailPage = () => {
  const { id } = useParams();
  return (
    <PagePlaceholder title={`Chi tiết bài viết #${id}`} owner="TV3 (bài viết) + TV4 (thích, bình luận)" />
  );
};

export default PostDetailPage;
