import mongoose from 'mongoose';
import Post from '../models/Post.js';
import AppError from '../utils/AppError.js';

const getUserId = (user) => String(user?._id ?? user?.id ?? '');
const getAuthorId = (post) => String(post.author?._id ?? post.author);

const getFollowModel = () => {
  const Follow = mongoose.models.Follow;
  if (!Follow) throw new AppError('Chưa có model Follow để kiểm tra quyền xem bài', 500);
  return Follow;
};

export const userCanViewPost = async (post, user) => {
  if (post.visibility !== 'followers') return true;
  if (!user) return false;

  const userId = getUserId(user);
  const authorId = getAuthorId(post);

  if (user.role === 'admin' || userId === authorId) return true;

  const follow = await getFollowModel().exists({ follower: userId, following: authorId });
  return Boolean(follow);
};

export const buildVisibleFilter = async (user) => {
  if (user?.role === 'admin') return {};
  if (!user) return { visibility: 'public' };

  const userId = getUserId(user);
  const following = await getFollowModel().find({ follower: userId }).distinct('following');
  return {
    $or: [{ visibility: 'public' }, { author: { $in: [...following, userId] } }],
  };
};

const canViewPost = async (req, res, next) => {
  const postId = req.params.id ?? req.params.postId;
  const post = await Post.findById(postId);
  if (!post) throw new AppError('Không tìm thấy bài viết', 404);

  if (!(await userCanViewPost(post, req.user))) {
    if (!req.user) throw new AppError('Vui lòng đăng nhập để xem bài viết này', 401);
    throw new AppError('Bài viết này chỉ dành cho người theo dõi tác giả', 403);
  }

  req.post = post;
  next();
};

export default canViewPost;
