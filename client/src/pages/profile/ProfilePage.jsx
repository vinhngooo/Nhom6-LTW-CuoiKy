import { useParams } from 'react-router-dom';
import PagePlaceholder from '../../components/PagePlaceholder.jsx';

const ProfilePage = () => {
  const { id } = useParams();
  return <PagePlaceholder title={`Trang cá nhân #${id}`} owner="TV1 (hồ sơ) + TV2 (nút theo dõi)" />;
};

export default ProfilePage;
