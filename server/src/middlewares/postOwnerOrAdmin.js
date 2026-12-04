import Post from '../models/Post.js';
import AppError from '../utils/AppError.js';

const guard =
  ({ allowAdmin, message }) =>
  async (req, res, next) => {
    const post = await Post.findById(req.params.id);
    if (!post) throw new AppError('Không tìm thấy bài viết', 404);

    const userId = String(req.user?._id ?? req.user?.id ?? '');
    const isOwner = userId === String(post.author);
    const isAdmin = allowAdmin && req.user?.role === 'admin';

    if (!isOwner && !isAdmin) throw new AppError(message, 403);

    req.post = post;
    next();
  };

export const postOwnerOnly = guard({
  allowAdmin: false,
  message: 'Chỉ chủ bài viết mới được sửa bài',
});

const postOwnerOrAdmin = guard({
  allowAdmin: true,
  message: 'Chỉ chủ bài viết hoặc admin mới được xoá bài',
});

export default postOwnerOrAdmin;