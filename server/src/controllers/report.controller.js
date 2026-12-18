import mongoose from 'mongoose';
import Report from '../models/Report.js';
import Post from '../models/Post.js';
import AppError from '../utils/AppError.js';
import { userCanViewPost } from '../middlewares/canViewPost.js';

// POST /api/reports
export const createReport = async (req, res) => {
  const { postId, reason } = req.body;

  if (!postId || !mongoose.isValidObjectId(postId)) {
    throw new AppError('ID bài viết không hợp lệ', 400);
  }

  const trimmedReason = typeof reason === 'string' ? reason.trim() : '';
  if (trimmedReason.length < 5 || trimmedReason.length > 500) {
    throw new AppError('Lý do báo cáo phải từ 5 đến 500 ký tự', 400);
  }

  const post = await Post.findById(postId);
  if (!post || !(await userCanViewPost(post, req.user))) {
    throw new AppError('Không tìm thấy bài viết', 404);
  }

  // Không cho tự báo cáo bài viết của chính mình
  if (post.author.toString() === req.user.id.toString()) {
    throw new AppError('Bạn không thể tự báo cáo bài viết của mình', 400);
  }

  // Chặn báo cáo trùng
  const existed = await Report.findOne({ reporter: req.user.id, post: postId });
  if (existed) {
    throw new AppError('Bạn đã báo cáo bài viết này trước đó', 409);
  }

  const report = await Report.create({
    reporter: req.user.id,
    post: postId,
    reason: trimmedReason,
  });

  res.status(201).json({
    message: 'Đã gửi báo cáo vi phạm thành công',
    report,
  });
};