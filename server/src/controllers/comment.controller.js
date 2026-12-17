import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import AppError from '../utils/AppError.js';
import { createNotification } from '../services/notification.service.js';

const AUTHOR_FIELDS = 'name avatar';

const notifySafe = async (payload) => {
  try {
    await createNotification(payload);
  } catch (err) {
    console.error('Không tạo được thông báo:', err.message);
  }
};

export const listComments = async (req, res) => {
  const post = req.post;

  const items = await Comment.find({ post: post._id })
    .sort({ createdAt: 1 })
    .populate('author', AUTHOR_FIELDS)
    .lean();

  res.json({ items });
};

export const createComment = async (req, res) => {
  const post = req.post;
  const { content, parentComment } = req.body;

  let parent = null;
  if (parentComment) {
    parent = await Comment.findById(parentComment).lean();
    if (!parent || String(parent.post) !== String(post._id)) {
      throw new AppError('Bình luận gốc không tồn tại', 404);
    }
    // Giới hạn bình luận 2 cấp: nếu trả lời vào một reply thì gắn về bình luận gốc của nó
    if (parent.parentComment) {
      throw new AppError('Chỉ hỗ trợ trả lời tối đa 2 cấp', 400);
    }
  }

  const created = await Comment.create({
    post: post._id,
    author: req.user._id,
    content: content.trim(),
    parentComment: parent ? parent._id : null,
  });

  const updatedPost = await Post.findByIdAndUpdate(
    post._id,
    { $inc: { commentCount: 1 } },
    { new: true },
  ).select('commentCount author');

  const comment = await Comment.findById(created._id)
    .populate('author', AUTHOR_FIELDS)
    .lean();

  // Gửi thông báo cho chủ bài viết (nếu khác người bình luận)
  if (String(post.author) !== String(req.user._id)) {
    await notifySafe({
      recipient: post.author,
      actor: req.user._id,
      type: 'comment',
      post: post._id,
    });
  }

  // Nếu là trả lời bình luận, gửi thêm thông báo 'reply' cho chủ bình luận gốc (nếu khác mình và khác chủ bài)
  if (
    parent &&
    String(parent.author) !== String(req.user._id) &&
    String(parent.author) !== String(post.author)
  ) {
    await notifySafe({
      recipient: parent.author,
      actor: req.user._id,
      type: 'comment',
      post: post._id,
    });
  }

  res.status(201).json({
    comment,
    commentCount: Math.max(updatedPost?.commentCount ?? 0, 0),
  });
};

export const deleteComment = async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    throw new AppError('Không tìm thấy bình luận', 404);
  }

  const post = await Post.findById(comment.post).select('author');
  const isCommentOwner = String(comment.author) === String(req.user._id);
  const isPostOwner = post && String(post.author) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';

  if (!isCommentOwner && !isPostOwner && !isAdmin) {
    throw new AppError('Bạn không có quyền xoá bình luận này', 403);
  }

  // Tìm cả các câu trả lời con (nếu đây là bình luận gốc)
  const replies = await Comment.find({ parentComment: comment._id })
    .select('_id')
    .lean();
  const deletedIds = [comment._id, ...replies.map((r) => r._id)];

  await Comment.deleteMany({ _id: { $in: deletedIds } });
  const removed = deletedIds.length;

  const updatedPost = await Post.findByIdAndUpdate(
    comment.post,
    { $inc: { commentCount: -removed } },
    { new: true },
  ).select('commentCount');

  res.json({
    deletedIds,
    removed,
    commentCount: Math.max(updatedPost?.commentCount ?? 0, 0),
  });
};
