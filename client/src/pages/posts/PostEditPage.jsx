import { useParams } from 'react-router-dom';
import PagePlaceholder from '../../components/PagePlaceholder.jsx';

const PostEditPage = () => {
  const { id } = useParams();
  return <PagePlaceholder title={`Sửa bài viết #${id}`} owner="TV3" />;
};

export default PostEditPage;
