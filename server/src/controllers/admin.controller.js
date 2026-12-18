import mongoose from 'mongoose';
import Report from '../models/Report.js';
import Post from '../models/Post.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { findPlaceCoords } from '../utils/placeCoords.js';

// GET /api/admin/reports?status=pending&page=1&limit=10
export const getReports = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status && ['pending', 'resolved', 'rejected'].includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const [items, total] = await Promise.all([
    Report.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('reporter', 'name email avatar')
      .populate({
        path: 'post',
        select: 'title location hidden author createdAt',
        populate: { path: 'author', select: 'name email' },
      })
      .lean(),
    Report.countDocuments(filter),
  ]);

  res.status(200).json({
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

// PATCH /api/admin/reports/:id  { status: 'resolved' | 'rejected', hidePost?: boolean }
export const resolveReport = async (req, res) => {
  const { id } = req.params;
  const { status, hidePost } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('ID báo cáo không hợp lệ', 400);
  }

  if (!['resolved', 'rejected'].includes(status)) {
    throw new AppError('Trạng thái xử lý phải là resolved hoặc rejected', 400);
  }

  const report = await Report.findById(id);
  if (!report) {
    throw new AppError('Không tìm thấy báo cáo', 404);
  }

  report.status = status;
  await report.save();

  // Nếu admin xác nhận vi phạm (resolved) -> mặc định ẩn bài viết bị báo cáo
  const shouldHide = status === 'resolved' && hidePost !== false;
  if (shouldHide && report.post) {
    await Post.findByIdAndUpdate(report.post, { $set: { hidden: true } });
  }

  res.status(200).json({
    message: shouldHide
      ? 'Đã xử lý báo cáo và ẩn bài viết vi phạm'
      : 'Đã cập nhật trạng thái báo cáo',
    report,
  });
};

// GET /api/admin/users?search=...&page=1&limit=10
export const getUsers = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = {};
  const keyword = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  if (keyword) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { email: { $regex: escaped, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

// PATCH /api/admin/users/:id/lock
export const toggleLockUser = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('ID người dùng không hợp lệ', 400);
  }

  if (id === req.user.id.toString()) {
    throw new AppError('Bạn không thể tự khóa tài khoản của chính mình', 400);
  }

  const user = await User.findById(id).select('-passwordHash');
  if (!user) {
    throw new AppError('Không tìm thấy người dùng', 404);
  }

  if (user.role === 'admin') {
    throw new AppError('Không thể khóa tài khoản quản trị', 400);
  }

  user.status = user.status === 'locked' ? 'active' : 'locked';
  await user.save();

  res.status(200).json({
    message: user.status === 'locked' ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
    user,
  });
};

// GET /api/admin/stats/locations?limit=10
export const getTopLocations = async (req, res) => {
  const limit = Math.min(20, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));

  const groups = await Post.aggregate([
    {
      $match: {
        hidden: { $ne: true },
        location: { $exists: true, $nin: [null, ''] },
      },
    },
    {
      $group: {
        _id: { $toLower: { $trim: { input: '$location' } } },
        name: { $first: { $trim: { input: '$location' } } },
        postCount: { $sum: 1 },
        totalLikes: { $sum: { $ifNull: ['$likeCount', 0] } },
      },
    },
  ]);

  const merged = new Map();
  groups.forEach((g) => {
    const name = findPlaceCoords(g.name)?.name ?? g.name;
    const cur = merged.get(name) ?? { location: name, postCount: 0, totalLikes: 0 };
    cur.postCount += g.postCount;
    cur.totalLikes += g.totalLikes;
    merged.set(name, cur);
  });

  const locations = [...merged.values()]
    .sort((a, b) => b.postCount - a.postCount || b.totalLikes - a.totalLikes)
    .slice(0, limit);

  res.status(200).json({ locations });
};