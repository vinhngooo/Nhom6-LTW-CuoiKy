import { isValidObjectId } from 'mongoose';
import Post from '../models/Post.js';
import Follow from '../models/Follow.js';
import AppError from '../utils/AppError.js';

const getUserId = (user) => String(user?._id ?? user?.id ?? '');
const getAuthorId = (post) => String(post.author?._id ?? post.author ?? '');

export const userCanViewPost = async (post, user) => {
  const isAdmin = user?.role === 'admin';
  if (post.hidden && !isAdmin) return false;
  if (post.visibility !== 'followers') return true;
  if (!user) return false;

  const userId = getUserId(user);
  const authorId = getAuthorId(post);
  if (!userId || !authorId) return false;

  if (isAdmin || userId === authorId) return true;

  const follow = await Follow.exists({ follower: userId, following: authorId });
  return Boolean(follow);
};

export const buildVisibleFilter = async (user) => {
  if (user?.role === 'admin') return {};

  const notHidden = { hidden: { $ne: true } };
  if (!user) return { ...notHidden, visibility: 'public' };

  const userId = getUserId(user);
  const following = await Follow.find({ follower: userId }).distinct('following');
  return {
    ...notHidden,
    $or: [{ visibility: 'public' }, { author: { $in: [...following, userId] } }],
  };
};

const canViewPost = async (req, res, next) => {
  const postId = req.params.id ?? req.params.postId;
  if (!isValidObjectId(postId)) {
    throw new AppError('Không tìm thấy bài viết', 404);
  }

  const post = await Post.findById(postId);
  if (!post) throw new AppError('Không tìm thấy bài viết', 404);

  if (post.hidden && req.user?.role !== 'admin') {
    throw new AppError('Không tìm thấy bài viết', 404);
  }

  if (!(await userCanViewPost(post, req.user))) {
    if (!req.user) throw new AppError('Vui lòng đăng nhập để xem bài viết này', 401);
    throw new AppError('Bài viết này chỉ dành cho người theo dõi tác giả', 403);
  }

  req.post = post;
  next();
};

export default canViewPost;