import mongoose from 'mongoose';

const { Schema } = mongoose;

const reportSchema = new Schema(
  {
    reporter: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Người báo cáo là bắt buộc'],
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      required: [true, 'Bài viết bị báo cáo là bắt buộc'],
    },
    reason: {
      type: String,
      required: [true, 'Lý do báo cáo là bắt buộc'],
      trim: true,
      minlength: [5, 'Lý do báo cáo tối thiểu 5 ký tự'],
      maxlength: [500, 'Lý do báo cáo tối đa 500 ký tự'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'resolved', 'rejected'],
        message: 'Trạng thái xử lý không hợp lệ',
      },
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

// Tối ưu lọc báo cáo theo trạng thái ở trang Admin
reportSchema.index({ status: 1, createdAt: -1 });
// Chặn 1 user spam báo cáo cùng 1 bài viết nhiều lần
reportSchema.index({ reporter: 1, post: 1 }, { unique: true });

const Report = mongoose.model('Report', reportSchema);

export default Report;