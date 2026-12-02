import Like from '../models/Like.js';
import { Post, Follow, FOLLOW_FIELDS, requireModel, currentUserId } from '../services/teammates.js';

const AUTHOR_FIELDS = 'username displayName fullName name avatar';

// GET /api/feed?page=1&limit=10 → { items, page, hasMore }
// Bài của những người mình theo dõi, mới nhất trước. Phân trang ở server: lấy dư 1 bài để biết còn trang sau không.
export const getFeed = async (req, res) => {
  const PostModel = requireModel(Post, 'Post', 'TV3');
  const FollowModel = requireModel(Follow, 'Follow', 'TV2');

  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 50);
  const userId = currentUserId(req);

  const follows = await FollowModel.find({ [FOLLOW_FIELDS.follower]: userId }).select(FOLLOW_FIELDS.following).lean();
  const authorIds = follows.map((follow) => follow[FOLLOW_FIELDS.following]);

  const posts = await PostModel.find({ author: { $in: authorIds } })
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit + 1)
    .populate('author', AUTHOR_FIELDS)
    .lean();

  const hasMore = posts.length > limit;
  const items = hasMore ? posts.slice(0, limit) : posts;

  // Một query duy nhất để biết mình đã thích bài nào (tránh N+1)
  const liked = await Like.find({ user: userId, post: { $in: items.map((post) => post._id) } })
    .select('post')
    .lean();
  const likedIds = new Set(liked.map((like) => String(like.post)));

  res.json({
    items: items.map((post) => ({
      ...post,
      likeCount: post.likeCount ?? 0,
      commentCount: post.commentCount ?? 0,
      likedByMe: likedIds.has(String(post._id)),
    })),
    page,
    hasMore,
  });
};
