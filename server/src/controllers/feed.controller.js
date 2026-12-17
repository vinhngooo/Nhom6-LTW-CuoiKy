import Post from '../models/Post.js';
import Follow from '../models/Follow.js';
import { attachLikedByMe } from '../services/like.service.js';

const AUTHOR_FIELDS = 'name avatar';

export const getFeed = async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const skip = (page - 1) * limit;

  // Lấy danh sách ID những người mà user hiện tại đang theo dõi
  const follows = await Follow.find({ follower: req.user._id })
    .select('following')
    .lean();
  const authorIds = follows.map((f) => f.following);

  // Bảng tin gồm bài của người đang theo dõi + bài của chính mình, loại bỏ bài bị admin ẩn
  const filter = {
    author: { $in: [...authorIds, req.user._id] },
    hidden: { $ne: true },
  };

  const posts = await Post.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit + 1)
    .populate('author', AUTHOR_FIELDS)
    .lean();

  const hasMore = posts.length > limit;
  const pagePosts = hasMore ? posts.slice(0, limit) : posts;

  // Gắn trạng thái likedByMe bằng hàm dùng chung trong like.service.js
  const items = await attachLikedByMe(pagePosts, req.user._id);

  res.json({
    items,
    page,
    hasMore,
  });
};
