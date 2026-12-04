import Comment from '../models/Comment.js';
import AppError from '../utils/AppError.js';
import { Post, requireModel, currentUserId, isAdmin, notify } from '../services/teammates.js';

const AUTHOR_FIELDS = 'username displayName fullName name avatar';

// GET /api/posts/:postId/comments → { items } (danh sách phẳng, cũ trước; client tự gom thành cây)
export const listComments = async (req, res) => {
  const items = await Comment.find({ post: req.params.postId })
    .sort({ createdAt: 1, _id: 1 })
    .limit(500)
    .populate('author', AUTHOR_FIELDS)
    .lean();
  res.json({ items });
};

// POST /api/posts/:postId/comments  body: { content, parentComment? }
export const createComment = async (req, res) => {
  const PostModel = requireModel(Post, 'Post', 'TV3');
  const userId = currentUserId(req);
  const { content, parentComment = null } = req.body;

  const post = await PostModel.findById(req.params.postId).select('author');
  if (!post) throw new AppError('Không tìm thấy bài viết', 404);

  let parent = null;
  if (parentComment) {
    parent = await Comment.findById(parentComment);
    if (!parent || String(parent.post) !== String(post._id)) throw new AppError('Bình luận gốc không tồn tại', 404);
    // Chỉ cho trả lời 1 cấp: không trả lời vào một câu trả lời
    if (parent.parentComment) throw new AppError('Không thể trả lời vào một câu trả lời', 400);
  }

  const created = await Comment.create({ post: post._id, author: userId, content, parentComment: parent?._id ?? null });
  const updated = await PostModel.findByIdAndUpdate(post._id, { $inc: { commentCount: 1 } }, { new: true }).select('commentCount');

  await notify({ recipient: post.author, sender: userId, type: 'comment', post: post._id, comment: created._id });
  if (parent && String(parent.author) !== String(post.author)) {
    await notify({ recipient: parent.author, sender: userId, type: 'reply', post: post._id, comment: created._id });
  }

  const comment = await Comment.findById(created._id).populate('author', AUTHOR_FIELDS).lean();
  res.status(201).json({ comment, commentCount: updated.commentCount });
};

// DELETE /api/comments/:id  (chủ bình luận hoặc admin). Xóa bình luận gốc thì xóa luôn các câu trả lời.
export const deleteComment = async (req, res) => {
  const PostModel = requireModel(Post, 'Post', 'TV3');
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new AppError('Không tìm thấy bình luận', 404);

  if (String(comment.author) !== currentUserId(req) && !isAdmin(req)) {
    throw new AppError('Bạn không có quyền xóa bình luận này', 403);
  }

  const { deletedCount } = await Comment.deleteMany({ $or: [{ _id: comment._id }, { parentComment: comment._id }] });
  const updated = await PostModel.findByIdAndUpdate(comment.post, { $inc: { commentCount: -deletedCount } }, { new: true }).select('commentCount');

  res.json({
    deletedIds: [String(comment._id)],
    removed: deletedCount,
    commentCount: Math.max(updated?.commentCount ?? 0, 0),
  });
};
