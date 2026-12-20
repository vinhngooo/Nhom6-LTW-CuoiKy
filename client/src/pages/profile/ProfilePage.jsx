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
import ProfilePlaces from '../../features/profile/ProfilePlaces.jsx';
import useUserPosts from '../../features/profile/useUserPosts';
import FollowListModal from '../../features/follows/FollowListModal.jsx';

const UserIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const ProfileContent = ({ id }) => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const profileRes = useFetch(`/users/${id}`);
  const statsRes = useFetch(`/users/${id}/stats`);
  const posts = useUserPosts(id);

  // Cập nhật số người theo dõi
  const [followerDelta, setFollowerDelta] = useState(0);

  // Quản lý trạng thái mở danh sách theo dõi
  const [followListType, setFollowListType] = useState(null);

  const isMe = Boolean(user) && String(user.id) === String(id);

  const requestedTab = searchParams.get('tab') ?? 'posts';

  const tab = PROFILE_TABS.some(
    (t) => t.key === requestedTab && (!t.onlyMe || isMe)
  )
    ? requestedTab
    : 'posts';

  const changeTab = (key) =>
    setSearchParams(key === 'posts' ? {} : { tab: key });

  if (profileRes.loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" className="text-primary" />
      </div>
    );
  }

  if (profileRes.error || !profileRes.data) {
    return (
      <EmptyState
        icon={<UserIcon />}
        title="Không tìm thấy người dùng"
        description={
          profileRes.error ?? 'Trang cá nhân này không tồn tại.'
        }
        className="mx-auto mt-10 max-w-lg"
      />
    );
  }

  const profile = profileRes.data.user;

  const coverImage = posts.items.find(
    (post) => post.images?.length
  )?.images[0];

  return (
    <div className="mx-auto flex w-full max-w-[1064px] flex-col gap-6">
      <ProfileHeader
        profile={profile}
        isMe={isMe}
        coverImage={coverImage}
        onFollowChange={(delta) =>
          setFollowerDelta((d) => d + delta)
        }
      />

      <ProfileStats
        stats={statsRes.data}
        followerCount={profile.followerCount + followerDelta}
        followingCount={profile.followingCount}
        onShowFollowList={setFollowListType}
      />

      <ProfileTabs
        active={tab}
        isMe={isMe}
        onChange={changeTab}
      />

      {tab === 'posts' && (
        <ProfilePostGrid posts={posts} isMe={isMe} />
      )}

      {tab === 'map' && (
        <ProfilePlaces userId={id} isMe={isMe} />
      )}

      {/* Hiển thị danh sách người theo dõi hoặc đang theo dõi */}
      {followListType && (
        <FollowListModal
          key={`${id}-${followListType}`}
          userId={id}
          type={followListType}
          onClose={() => setFollowListType(null)}
        />
      )}
    </div>
  );
};

const ProfilePage = () => {
  const { id } = useParams();

  return <ProfileContent key={id} id={id} />;
};

export default ProfilePage;
