import { Link } from 'react-router-dom';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import { useToast } from '../../contexts/ToastContext';
import FollowButton from '../follows/FollowButton.jsx';

const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);

// Phần đầu trang cá nhân theo Figma: ảnh bìa, ảnh đại diện, tên, giới thiệu, nút thao tác.
// Ảnh bìa: model User chưa có trường ảnh bìa nên dùng ảnh của bài mới nhất (không có thì để nền xanh sương).
const ProfileHeader = ({ profile, isMe, coverImage, onFollowChange }) => {
  const toast = useToast();

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Đã sao chép liên kết trang cá nhân');
    } catch {
      toast.error('Không sao chép được liên kết');
    }
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="h-40 overflow-hidden rounded-3xl bg-subtle sm:h-[220px] dark:bg-[linear-gradient(135deg,#1c1c1c_0%,#241a13_100%)]">
        {coverImage && <img src={coverImage} alt="" className="size-full object-cover" />}
      </div>

      <div className="flex flex-col gap-5 sm:pl-8 lg:flex-row lg:items-end lg:gap-6">
        <Avatar
          name={profile.name}
          src={profile.avatar}
          size={128}
          className="font-display ring-[6px] ring-page"
        />

        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[32px] font-semibold leading-tight text-ink">{profile.name}</h1>
          {profile.bio && <p className="mt-1.5 max-w-[520px] text-sm text-ink-soft">{profile.bio}</p>}
        </div>

        <div className="flex items-center gap-2.5 pb-1">
          {isMe ? (
            <Button as={Link} to="/settings/profile" variant="outline" icon={<EditIcon />}>
              Chỉnh sửa hồ sơ
            </Button>
          ) : (
            // TV2 – nút Theo dõi
            <FollowButton userId={profile.id} onChange={onFollowChange} />
          )}
          <button
            type="button"
            onClick={handleShare}
            aria-label="Sao chép liên kết trang cá nhân"
            className="inline-flex size-[42px] cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-subtle"
          >
            <SendIcon />
          </button>
        </div>
      </div>
    </section>
  );
};

export default ProfileHeader;
