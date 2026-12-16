import { Link } from 'react-router-dom';
import { formatCount, formatMonthYear } from '../../utils/formatNumber';

const PinIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const HeartIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </svg>
);

// Ô bài viết trên trang cá nhân (Figma: Post/Tile): ảnh phủ kín, tiêu đề và địa điểm đè ở đáy.
const PostTile = ({ post }) => {
  const cover = post.images?.[0];
  const likes = post.likeCount ?? post.likesCount;

  return (
    <Link
      to={`/posts/${post._id}`}
      className="group relative block aspect-[340/400] overflow-hidden rounded-[18px] bg-navy-700 dark:bg-subtle"
    >
      {cover && (
        <img
          src={cover}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      )}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(11,31,58,0)_45%,rgba(11,31,58,0.85)_100%)] dark:bg-[linear-gradient(to_bottom,rgba(0,0,0,0)_40%,rgba(0,0,0,0.8)_100%)]" />

      {/* Số lượt thích: chỉ hiện khi API bài viết có trường này (TV4) */}
      {likes !== undefined && (
        <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-navy-900">
          <span className="text-desert-500">
            <HeartIcon />
          </span>
          {formatCount(likes)}
        </span>
      )}

      <div className="absolute inset-x-5 bottom-5 flex flex-col gap-1.5">
        <h3 className="line-clamp-2 font-display text-[19px] font-semibold leading-snug text-white">{post.title}</h3>
        <p className="flex items-center gap-1.5 text-xs font-medium text-white">
          <span className="text-desert-300">
            <PinIcon />
          </span>
          <span className="truncate">
            {post.location}
            {post.travelDate && ` · ${formatMonthYear(post.travelDate)}`}
          </span>
        </p>
      </div>
    </Link>
  );
};

export default PostTile;
