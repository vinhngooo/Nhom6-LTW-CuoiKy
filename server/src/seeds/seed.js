import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';

// TV3 – Script seed: chạy bằng `npm run seed`
// Cần tạo: ≥ 10 user (có admin), ~50 bài viết, follow, like, bình luận, thông báo, báo cáo.
// Mỗi người gửi dữ liệu mẫu cho collection của mình.

const seed = async () => {
  await connectDB();

  // TODO (TV3): xóa dữ liệu cũ rồi tạo dữ liệu mẫu

  console.log('Seed xong');
  await mongoose.disconnect();
};

seed();
