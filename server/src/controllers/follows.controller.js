import mongoose from 'mongoose';
import Follow from '../models/Follow.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { createNotification } from '../services/notification.service.js';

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

    try {
      await createNotification({ recipient: target._id, actor: req.user._id, type: 'follow' });
    } catch (err) {
      // Lỗi tạo thông báo không được làm hỏng thao tác theo dõi
      console.error('Không tạo được thông báo theo dõi:', err.message);
    }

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

// Dùng chung cho followers và following, chỉ khác cột lọc và cột lấy ra
const listFollows = async (req, res, next, { match, pick }) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) throw new AppError('id không hợp lệ', 400);

    const user = await User.findById(id);
    if (!user) throw new AppError('Không tìm thấy người dùng', 404);

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);
    const filter = { [match]: id };

    const [items, total] = await Promise.all([
      Follow.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate(pick, 'name avatar bio'),
      Follow.countDocuments(filter),
    ]);

    res.json({
      users: items.map((item) => item[pick]).filter(Boolean),
      total,
      page,
      hasMore: page * limit < total,
    });
  } catch (err) {
    next(err);
  }
};

// Ai đang theo dõi :id
export const getFollowers = (req, res, next) =>
  listFollows(req, res, next, { match: 'following', pick: 'follower' });

// :id đang theo dõi ai
export const getFollowing = (req, res, next) =>
  listFollows(req, res, next, { match: 'follower', pick: 'following' });

// Người đang đăng nhập có đang theo dõi :userId không
export const checkFollowing = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) {
      throw new AppError('userId không hợp lệ', 400);
    }
    const exists = await Follow.exists({ follower: req.user._id, following: userId });
    res.json({ following: Boolean(exists) });
  } catch (err) {
    next(err);
  }
};

// Gợi ý theo dõi: "bạn của bạn", bổ sung bằng người được theo dõi nhiều
export const getSuggestions = async (req, res, next) => {
  try {
    const me = req.user._id;
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 5, 1), 20);

    // 1. Những người tôi đang theo dõi, loại họ và chính tôi khỏi kết quả
    const myFollowing = await Follow.distinct('following', { follower: me });
    const exclude = [me, ...myFollowing];

    // 2. Người mà những người tôi theo dõi cũng theo dõi, đếm số người chung
    const mutual = await Follow.aggregate([
      { $match: { follower: { $in: myFollowing }, following: { $nin: exclude } } },
      { $group: { _id: '$following', mutualCount: { $sum: 1 } } },
      { $sort: { mutualCount: -1 } },
      { $limit: limit },
    ]);

    // 3. Chưa đủ thì bổ sung người có nhiều người theo dõi nhất
    let popular = [];
    if (mutual.length < limit) {
      const taken = mutual.map((m) => m._id);
      popular = await Follow.aggregate([
        { $match: { following: { $nin: [...exclude, ...taken] } } },
        { $group: { _id: '$following', followerCount: { $sum: 1 } } },
        { $sort: { followerCount: -1 } },
        { $limit: limit - mutual.length },
      ]);
    }

    // 4. Lấy thông tin người dùng, chỉ tài khoản hoạt động và là thành viên
    const ranked = [...mutual, ...popular];
    const users = await User.find({
      _id: { $in: ranked.map((r) => r._id) },
      status: 'active',
      role: 'member',
    }).select('name avatar bio');
    const byId = new Map(users.map((u) => [String(u._id), u]));

    const result = ranked
      .map((r) => {
        const u = byId.get(String(r._id));
        return u && { ...u.toObject(), mutualCount: r.mutualCount || 0 };
      })
      .filter(Boolean);

    res.json({ users: result });
  } catch (err) {
    next(err);
  }
};