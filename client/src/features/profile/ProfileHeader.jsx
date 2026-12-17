import { Link } from 'react-router-dom';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import TopoPattern from '../../components/common/TopoPattern.jsx';
import { formatMonthYear } from '../../utils/formatNumber';
import { assetUrl } from '../../utils/assetUrl';
import { useToast } from '../../contexts/ToastContext';
import FollowButton from '../follows/FollowButton.jsx';

const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

const CalendarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);

// Phần đầu trang cá nhân theo Figma: ảnh bìa, ảnh đại diện, tên, giới thiệu, nút thao tác.
// Ảnh bìa: model User chưa có trường ảnh bìa nên dùng ảnh của bài mới nhất.
// Chưa có ảnh thì dùng dải màu nhấn nhạt -> nền trang với hoạ tiết đường đồng mức, hợp chủ đề du lịch.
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
    <section className="flex flex-col">
      <div className="relative h-44 overflow-hidden rounded-3xl bg-linear-120 from-tint via-page to-subtle text-ink/[0.09] sm:h-[220px]">
        {coverImage ? <img src={assetUrl(coverImage)} alt="" className="size-full object-cover" /> : <TopoPattern />}
      </div>

      {/* Ảnh đại diện đè lên mép dưới ảnh bìa */}
      <div className="flex flex-col gap-4 px-4 sm:px-8 lg:flex-row lg:items-end lg:gap-6">
        <Avatar
          name={profile.name}
          src={profile.avatar}
          size={120}
          className="relative z-10 -mt-14 self-start font-display ring-[6px] ring-page sm:-mt-16"
        />

        <div className="min-w-0 flex-1 lg:pb-1">
          <h1 className="font-display text-[30px] font-semibold leading-tight text-ink sm:text-[34px]">{profile.name}</h1>
          {profile.bio && <p className="mt-1.5 max-w-[560px] text-[15px] leading-relaxed text-ink-soft">{profile.bio}</p>}
          {profile.createdAt && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-muted">
              <CalendarIcon />
              Tham gia từ {formatMonthYear(profile.createdAt)}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5 lg:pb-1.5">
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
