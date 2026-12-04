import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import useFetch from '../../hooks/useFetch';
import EmptyState from '../../components/common/EmptyState.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import ProfileHeader from '../../features/profile/ProfileHeader.jsx';
import ProfileStats from '../../features/profile/ProfileStats.jsx';
import ProfileTabs from '../../features/profile/ProfileTabs.jsx';
import { PROFILE_TABS } from '../../features/profile/profileTabConfig';
import ProfilePostGrid from '../../features/profile/ProfilePostGrid.jsx';
import useUserPosts from '../../features/profile/useUserPosts';

const UserIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const MapIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
    <line x1="9" x2="9" y1="3" y2="18" />
    <line x1="15" x2="15" y1="6" y2="21" />
  </svg>
);

const BookmarkIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
  </svg>
);

// Nội dung trang của một người. Được render lại từ đầu (key={id}) khi chuyển sang người khác.
const ProfileContent = ({ id }) => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const profileRes = useFetch(`/users/${id}`);
  const statsRes = useFetch(`/users/${id}/stats`);
  const posts = useUserPosts(id);

  // Số người theo dõi thay đổi ngay khi bấm nút Theo dõi (TV2 gọi onChange(+1/-1))
  const [followerDelta, setFollowerDelta] = useState(0);

  const isMe = Boolean(user) && String(user.id) === String(id);
  const requestedTab = searchParams.get('tab') ?? 'posts';
  const tab = PROFILE_TABS.some((t) => t.key === requestedTab && (!t.onlyMe || isMe)) ? requestedTab : 'posts';

  const changeTab = (key) => setSearchParams(key === 'posts' ? {} : { tab: key });

  if (profileRes.loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" className="text-desert-500" />
      </div>
    );
  }

  if (profileRes.error || !profileRes.data) {
    return (
      <EmptyState
        icon={<UserIcon />}
        title="Không tìm thấy người dùng"
        description={profileRes.error ?? 'Trang cá nhân này không tồn tại.'}
        className="mx-auto mt-10 max-w-lg"
      />
    );
  }

  const profile = profileRes.data.user;
  const coverImage = posts.items.find((post) => post.images?.length)?.images[0];

  return (
    <div className="mx-auto flex w-full max-w-[1064px] flex-col gap-6">
      <ProfileHeader
        profile={profile}
        isMe={isMe}
        coverImage={coverImage}
        onFollowChange={(delta) => setFollowerDelta((d) => d + delta)}
      />

      <ProfileStats
        stats={statsRes.data}
        followerCount={profile.followerCount + followerDelta}
        followingCount={profile.followingCount}
      />

      <ProfileTabs active={tab} isMe={isMe} onChange={changeTab} />

      {tab === 'posts' && <ProfilePostGrid posts={posts} isMe={isMe} />}
      {tab === 'map' && (
        <EmptyState
          icon={<MapIcon />}
          title="Bản đồ các nơi đã đi"
          description="Bản đồ sẽ hiện khi bài viết có lưu toạ độ địa điểm."
        />
      )}
      {tab === 'saved' && (
        <EmptyState icon={<BookmarkIcon />} title="Chưa có bài viết đã lưu" description="Bài bạn lưu sẽ nằm ở đây." />
      )}
    </div>
  );
};

// TV1 – Trang cá nhân /users/:id
const ProfilePage = () => {
  const { id } = useParams();
  return <ProfileContent key={id} id={id} />;
};

export default ProfilePage;
