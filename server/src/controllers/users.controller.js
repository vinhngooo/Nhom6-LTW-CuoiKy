import mongoose from 'mongoose';
import User from '../models/User.js';
import Follow from '../models/Follow.js';
import AppError from '../utils/AppError.js';
import { removeAvatarFile } from '../middlewares/uploadAvatar.js';
import { PROFILE_FIELDS } from '../validators/user.validator.js';

// TV1 – Trang cá nhân

// Thông tin của chính mình (giống dạng user mà /auth/login trả về, để client cập nhật AuthContext)
const toMe = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  bio: user.bio,
  role: user.role,
  status: user.status,
});

// Thông tin công khai: không có email
const toPublicProfile = (user) => ({
  id: user._id,
  name: user.name,
  avatar: user.avatar,
  bio: user.bio,
  role: user.role,
  createdAt: user.createdAt,
});

// GET /api/users/:id
export const getUserProfile = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new AppError('id không hợp lệ', 400);

  const user = await User.findById(id);
  if (!user) throw new AppError('Không tìm thấy người dùng', 404);

  const [followerCount, followingCount] = await Promise.all([
    Follow.countDocuments({ following: id }),
    Follow.countDocuments({ follower: id }),
  ]);

  res.json({ user: { ...toPublicProfile(user), followerCount, followingCount } });
};

// PATCH /api/users/me  (body: { name?, bio? } – đã validate ở user.validator.js)
export const updateMe = async (req, res) => {
  const user = req.user;
  PROFILE_FIELDS.forEach((key) => {
    if (req.body[key] !== undefined) user[key] = req.body[key];
  });
  await user.save();
  res.json({ user: toMe(user) });
};

// PATCH /api/users/me/avatar  (multipart, trường "avatar")
export const updateMyAvatar = async (req, res) => {
  const user = req.user;
  const oldAvatar = user.avatar;

  user.avatar = req.avatarPath;
  try {
    await user.save();
  } catch (err) {
    await removeAvatarFile(req.avatarPath); // lưu lỗi thì xoá ảnh vừa upload
    throw err;
  }

  await removeAvatarFile(oldAvatar);
  res.json({ user: toMe(user) });
};
