import mongoose from 'mongoose';
import Follow from '../models/Follow.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

export const followUser = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      throw new AppError('userId không hợp lệ', 400);
    }
    if (String(userId) === String(req.user._id)) {
      throw new AppError('Không thể tự theo dõi chính mình', 400);
    }

    const target = await User.findById(userId);
    if (!target) throw new AppError('Không tìm thấy người dùng', 404);

    // Theo dõi trùng: unique index ném lỗi 11000, errorHandler đổi thành 409
    const follow = await Follow.create({ follower: req.user._id, following: userId });

    // TODO: gọi createNotification của TV5 (type 'follow') khi hàm đó có trong repo

    res.status(201).json({ follow });
  } catch (err) {
    next(err);
  }
};

export const unfollowUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) {
      throw new AppError('userId không hợp lệ', 400);
    }

    const result = await Follow.deleteOne({ follower: req.user._id, following: userId });
    if (result.deletedCount === 0) {
      throw new AppError('Bạn chưa theo dõi người này', 404);
    }

    res.json({ message: 'Đã bỏ theo dõi' });
  } catch (err) {
    next(err);
  }
};