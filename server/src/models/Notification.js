import mongoose from 'mongoose';

const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Người nhận thông báo là bắt buộc'],
    },
    actor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Người thực hiện hành động là bắt buộc'],
    },
    type: {
      type: String,
      enum: {
        values: ['like', 'comment', 'reply', 'follow'],
        message: 'Loại thông báo không hợp lệ',
      },
      required: [true, 'Loại thông báo là bắt buộc'],
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      default: null, // null khi type là 'follow'
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Tối ưu truy vấn danh sách thông báo mới nhất và đếm số chưa đọc
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1 });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;