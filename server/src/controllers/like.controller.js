import Like from '../models/Like.js';
import AppError from '../utils/AppError.js';
import { Post, requireModel, currentUserId, notify } from '../services/teammates.js';

const findPostOr404 = async (postId) => {
  const PostModel = requireModel(Post, 'Post', 'TV3');
  const post = await PostModel.findById(postId).select('author likeCount');
  if (!post) throw new AppError('Không tìm thấy bài viết', 404);
  return { PostModel, post };
};

// POST /api/posts/:postId/likes
// Unique index {user, post} chặn thích 2 lần: Mongo ném lỗi 11000, errorHandler đổi thành 409.
export const likePost = async (req, res) => {
  const userId = currentUserId(req);
  const { PostModel, post } = await findPostOr404(req.params.postId);

  await Like.create({ user: userId, post: post._id });
  const updated = await PostModel.findByIdAndUpdate(post._id, { $inc: { likeCount: 1 } }, { new: true }).select('likeCount');

  await notify({ recipient: post.author, sender: userId, type: 'like', post: post._id });

  res.status(201).json({ liked: true, likeCount: updated.likeCount });
};

// DELETE /api/posts/:postId/likes
export const unlikePost = async (req, res) => {
  const { PostModel, post } = await findPostOr404(req.params.postId);

  const removed = await Like.findOneAndDelete({ user: currentUserId(req), post: post._id });
  if (!removed) throw new AppError('Bạn chưa thích bài viết này', 404);

  const updated = await PostModel.findByIdAndUpdate(post._id, { $inc: { likeCount: -1 } }, { new: true }).select('likeCount');

  res.json({ liked: false, likeCount: Math.max(updated.likeCount, 0) });
};
