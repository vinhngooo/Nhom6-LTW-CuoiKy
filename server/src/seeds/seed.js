import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { seedUsers, seedFollows } from './data/users.js';
import { seedPosts } from './data/posts.js';
import { seedLikesAndComments } from './data/interactions.js';
import { seedNotificationsAndReports } from './data/moderation.js';

const run = async () => {
  await connectDB();
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((model) => model.syncIndexes()));

  const users = await seedUsers();
  const follows = await seedFollows(users);
  const posts = users.length ? await seedPosts(users) : [];
  const { likes, comments } = await seedLikesAndComments(users, posts);
  const { notifications, reports } = await seedNotificationsAndReports(users, posts);

  console.table({
    users: users.length,
    follows: follows.length,
    posts: posts.length,
    likes: likes.length,
    comments: comments.length,
    notifications: notifications.length,
    reports: reports.length,
  });
};

try {
  await run();
  console.log('Seed xong. Đăng nhập: admin@noma.vn / 123456 hoặc lan@noma.vn / 123456');
} catch (err) {
  console.error('Seed lỗi:', err);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}