import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import AppError from '../utils/AppError.js';

// GET /api/notifications?page=1&limit=15
export const getMyNotifications = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 15));
  const skip = (page - 1) * limit;

  const filter = { recipient: req.user.id };

  const [items, total] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('actor', 'name avatar')
      .populate('post', 'title location')
      .lean(),
    Notification.countDocuments(filter),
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

// GET /api/notifications/unread-count
export const getUnreadCount = async (req, res) => {
  const count = await Notification.countDocuments({
    recipient: req.user.id,
    isRead: false,
  });

  res.status(200).json({ count });
};

// PATCH /api/notifications/:id/read
export const markAsRead = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('ID thông báo không hợp lệ', 400);
  }

  const notification = await Notification.findById(id);
  if (!notification) {
    throw new AppError('Không tìm thấy thông báo', 404);
  }

  // Kiểm tra đúng chủ sở hữu thông báo
  if (notification.recipient.toString() !== req.user.id.toString()) {
    throw new AppError('Bạn không có quyền thao tác thông báo này', 403);
  }

  if (!notification.isRead) {
    notification.isRead = true;
    await notification.save();
  }

  res.status(200).json({ notification });
};

// PATCH /api/notifications/read-all
export const markAllAsRead = async (req, res) => {
  const result = await Notification.updateMany(
    { recipient: req.user.id, isRead: false },
    { $set: { isRead: true } }
  );

  res.status(200).json({
    message: 'Đã đánh dấu tất cả thông báo là đã đọc',
    modifiedCount: result.modifiedCount,
  });
};