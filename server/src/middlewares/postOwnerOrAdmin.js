import Post from '../models/Post.js';
import AppError from '../utils/AppError.js';

const postOwnerOrAdmin = async (req, res, next) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new AppError('Không tìm thấy bài viết', 404);

  const userId = String(req.user?._id ?? req.user?.id ?? '');
  const isOwner = userId === String(post.author);
  const isAdmin = req.user?.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new AppError('Bạn không có quyền thao tác với bài viết này', 403);
  }

  req.post = post;
  next();
};

export default postOwnerOrAdmin;