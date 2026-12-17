import { Link } from 'react-router-dom';
import TopoPattern from '../../components/common/TopoPattern.jsx';
import { formatCount, formatMonthYear } from '../../utils/formatNumber';
import { assetUrl } from '../../utils/assetUrl';

const PinIcon = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
// Bài chưa có ảnh: dạng "bưu thiếp" sáng (dải màu ấm + đường đồng mức + ghim), chữ màu mực thay vì chữ trắng.
const PostTile = ({ post }) => {
  const cover = post.images?.[0];
  const likes = post.likeCount ?? post.likesCount;
  const text = cover ? 'text-white' : 'text-ink';

  return (
    <Link
      to={`/posts/${post._id}`}
      className={`group relative block aspect-[4/3] overflow-hidden rounded-[18px] transition duration-300 hover:-translate-y-1 hover:shadow-pop focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:aspect-[340/400] ${
        cover ? 'bg-navy-700 dark:bg-subtle' : 'border border-line bg-linear-160 from-tint via-surface to-subtle'
      }`}
    >
      {cover ? (
        <>
          <img
            src={assetUrl(cover)}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(11,31,58,0)_45%,rgba(11,31,58,0.85)_100%)] dark:bg-[linear-gradient(to_bottom,rgba(0,0,0,0)_40%,rgba(0,0,0,0.8)_100%)]" />
        </>
      ) : (
        <>
          <span className="text-ink/[0.08]">
            <TopoPattern />
          </span>
          <span className="absolute top-5 left-5 inline-flex size-10 items-center justify-center rounded-full bg-surface/80 text-tint-ink shadow-sm">
            <PinIcon size={18} />
          </span>
        </>
      )}

      {/* Số lượt thích: chỉ hiện khi API bài viết có trường này (TV4) */}
      {likes !== undefined && (
        <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-navy-900">
          <span className="text-primary">
            <HeartIcon />
          </span>
          {formatCount(likes)}
        </span>
      )}

      <div className="absolute inset-x-5 bottom-5 flex flex-col gap-1.5">
        <h3 className={`line-clamp-2 font-display text-[19px] font-semibold leading-snug ${text}`}>{post.title}</h3>
        <p className={`flex items-center gap-1.5 text-xs font-medium ${cover ? 'text-white' : 'text-ink-soft'}`}>
          <span className={cover ? 'text-primary-soft' : 'text-tint-ink'}>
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
