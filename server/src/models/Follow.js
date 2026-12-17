import mongoose from 'mongoose';

const followSchema = new mongoose.Schema(
  {
    follower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    following: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Mỗi cặp (người theo dõi, người được theo dõi) chỉ có một bản ghi
followSchema.index({ follower: 1, following: 1 }, { unique: true });
// Tăng tốc truy vấn "ai đang theo dõi X"
followSchema.index({ following: 1 });

const Follow = mongoose.model('Follow', followSchema);

export default Follow;