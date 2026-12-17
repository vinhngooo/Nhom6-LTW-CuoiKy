import Like from '../models/Like.js';
import Post from '../models/Post.js';
import AppError from '../utils/AppError.js';
import { createNotification } from '../services/notification.service.js';

const notifySafe = async (payload) => {
  try {
    await createNotification(payload);
  } catch (err) {
    console.error('Không tạo được thông báo:', err.message);
  }
};

export const likePost = async (req, res) => {
  const post = req.post;

  const existing = await Like.findOne({ post: post._id, user: req.user._id }).lean();
  if (existing) {
    throw new AppError('Bạn đã thích bài viết này rồi', 409);
  }

  // Tạo Like trước rồi mới tăng likeCount
  await Like.create({ post: post._id, user: req.user._id });
  const updatedPost = await Post.findByIdAndUpdate(
    post._id,
    { $inc: { likeCount: 1 } },
    { new: true },
  ).select('likeCount author');

  // Tạo thông báo cho chủ bài viết (dùng actor, không tự thông báo cho chính mình)
  if (String(post.author) !== String(req.user._id)) {
    await notifySafe({
      recipient: post.author,
      actor: req.user._id,
      type: 'like',
      post: post._id,
    });
  }

  res.status(201).json({
    liked: true,
    likeCount: Math.max(updatedPost?.likeCount ?? 0, 0),
  });
};

export const unlikePost = async (req, res) => {
  const post = req.post;

  const deleted = await Like.findOneAndDelete({ post: post._id, user: req.user._id });
  if (!deleted) {
    throw new AppError('Bạn chưa thích bài viết này', 404);
  }

  const updatedPost = await Post.findByIdAndUpdate(
    post._id,
    { $inc: { likeCount: -1 } },
    { new: true },
  ).select('likeCount');

  res.json({
    liked: false,
    likeCount: Math.max(updatedPost?.likeCount ?? 0, 0),
  });
};
