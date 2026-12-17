import Like from '../models/Like.js';
import Comment from '../models/Comment.js';

// Thêm likedByMe vào mỗi bài (posts là object thường, VD kết quả .lean()).
// Khách: luôn false. Một truy vấn duy nhất.
export const attachLikedByMe = async (posts, userId) => {
  if (!userId || posts.length === 0) {
    return posts.map((p) => ({ ...p, likedByMe: false }));
  }
  const liked = await Like.find({
    user: userId,
    post: { $in: posts.map((p) => p._id) },
  })
    .select('post')
    .lean();
  const ids = new Set(liked.map((l) => String(l.post)));
  return posts.map((p) => ({ ...p, likedByMe: ids.has(String(p._id)) }));
};

// Gọi khi xoá bài
export const removePostInteractions = async (postId) => {
  await Promise.all([
    Like.deleteMany({ post: postId }),
    Comment.deleteMany({ post: postId }),
  ]);
};
