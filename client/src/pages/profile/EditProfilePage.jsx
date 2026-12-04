import { useAuth } from '../../contexts/AuthContext';
import EditProfileForm from '../../features/profile/EditProfileForm.jsx';

// TV1 – Sửa hồ sơ và ảnh đại diện (/settings/profile, đã nằm trong ProtectedRoute)
const EditProfilePage = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-6">
      <h1 className="font-display text-[32px] font-semibold leading-tight text-ink">Chỉnh sửa hồ sơ</h1>
      {user && <EditProfileForm key={user.id} user={user} />}
    </div>
  );
};

export default EditProfilePage;
