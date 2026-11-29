import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Thiếu MONGODB_URI trong file .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log(`Đã kết nối MongoDB: ${mongoose.connection.name}`);
  } catch (error) {
    console.error(`Kết nối MongoDB thất bại: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
