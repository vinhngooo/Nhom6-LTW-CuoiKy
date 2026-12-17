import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// Unique index: một người chỉ thích một bài một lần. Thích lần 2 → MongoDB báo lỗi 11000 → errorHandler trả 409.
likeSchema.index({ user: 1, post: 1 }, { unique: true });
likeSchema.index({ post: 1 });

export default mongoose.models.Like ?? mongoose.model('Like', likeSchema);
