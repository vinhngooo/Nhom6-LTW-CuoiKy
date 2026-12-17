import mongoose from 'mongoose';
import User from '../models/User.js';
import Follow from '../models/Follow.js';
import Post from '../models/Post.js';
import { buildVisibleFilter } from '../middlewares/canViewPost.js';
import AppError from '../utils/AppError.js';
import { findPlaceCoords } from '../utils/placeCoords.js';
import { removeAvatarFile } from '../middlewares/uploadAvatar.js';
import { PROFILE_FIELDS } from '../validators/user.validator.js';

// TV1 – Trang cá nhân

// Thông tin của chính mình (giống dạng user mà /auth/login trả về, để client cập nhật AuthContext)
const toMe = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  bio: user.bio,
  role: user.role,
  status: user.status,
});

// Thông tin công khai: không có email
const toPublicProfile = (user) => ({
  id: user._id,
  name: user.name,
  avatar: user.avatar,
  bio: user.bio,
  role: user.role,
  createdAt: user.createdAt,
});

// GET /api/users/:id
export const getUserProfile = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new AppError('id không hợp lệ', 400);

  const user = await User.findById(id);
  if (!user) throw new AppError('Không tìm thấy người dùng', 404);

  const [followerCount, followingCount] = await Promise.all([
    Follow.countDocuments({ following: id }),
    Follow.countDocuments({ follower: id }),
  ]);

  res.json({ user: { ...toPublicProfile(user), followerCount, followingCount } });
};

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;

const toPositiveInt = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

// Bài của :id mà người đang xem được phép thấy (lọc quyền bằng buildVisibleFilter của TV3)
const buildUserPostsFilter = async (authorId, viewer) => ({
  $and: [{ author: authorId }, await buildVisibleFilter(viewer)],
});

const ensureUserExists = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError('id không hợp lệ', 400);
  const exists = await User.exists({ _id: id });
  if (!exists) throw new AppError('Không tìm thấy người dùng', 404);
};

// GET /api/users/:id/posts?page=&limit=
export const getUserPosts = async (req, res) => {
  const { id } = req.params;
  await ensureUserExists(id);

  const page = toPositiveInt(req.query.page, 1);
  const limit = Math.min(toPositiveInt(req.query.limit, DEFAULT_LIMIT), MAX_LIMIT);
  const filter = await buildUserPostsFilter(id, req.user);

  const [items, total] = await Promise.all([
    Post.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', 'name avatar')
      .lean(),
    Post.countDocuments(filter),
  ]);

  res.json({
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasMore: page * limit < total,
  });
};

// GET /api/users/:id/stats -> { postCount, placeCount, totalCost }
// Chỉ tính trên những bài người đang xem được phép thấy.
export const getUserStats = async (req, res) => {
  const { id } = req.params;
  await ensureUserExists(id);

  // aggregate không tự ép kiểu id như find(), nên cast bộ lọc theo schema Post trước
  const match = Post.find().cast(Post, await buildUserPostsFilter(id, req.user));

  const [stats] = await Post.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        postCount: { $sum: 1 },
        totalCost: { $sum: { $ifNull: ['$cost', 0] } },
        // "Đà Lạt" và " đà lạt " tính là một địa điểm
        places: { $addToSet: { $toLower: { $trim: { input: '$location' } } } },
      },
    },
  ]);

  if (!stats) return res.json({ postCount: 0, placeCount: 0, totalCost: 0 });

  // Đếm địa điểm giống bản đồ: "Hội An" và "Phố cổ Hội An" là một nơi
  const placeCount = new Set(stats.places.map((place) => findPlaceCoords(place)?.name ?? place)).size;
  return res.json({ postCount: stats.postCount, placeCount, totalCost: stats.totalCost });
};

const MAX_PLACES = 200;

// GET /api/users/:id/places -> { places: [...], unlocated: [...] }
// Các nơi đã đi để vẽ bản đồ Leaflet. Chỉ tính những bài người đang xem được phép thấy.
//   places:    nơi tra được toạ độ { name, lat, lng, postCount, totalCost, lastTravelDate, latestPost, locations }
//   unlocated: nơi chưa có trong bảng toạ độ { name, postCount }, vẫn liệt kê để người xem biết
export const getUserPlaces = async (req, res) => {
  const { id } = req.params;
  await ensureUserExists(id);

  const match = Post.find().cast(Post, await buildUserPostsFilter(id, req.user));

  // Gom bài theo địa điểm (không phân biệt hoa thường, bỏ khoảng trắng thừa).
  // Sắp theo ngày đi giảm dần trước $group để $first là chuyến gần nhất.
  const groups = await Post.aggregate([
    { $match: match },
    { $sort: { travelDate: -1, createdAt: -1 } },
    {
      $group: {
        _id: { $toLower: { $trim: { input: '$location' } } },
        name: { $first: { $trim: { input: '$location' } } },
        postCount: { $sum: 1 },
        totalCost: { $sum: { $ifNull: ['$cost', 0] } },
        lastTravelDate: { $first: '$travelDate' },
        latestPost: { $first: { _id: '$_id', title: '$title' } },
      },
    },
    { $sort: { postCount: -1, lastTravelDate: -1 } },
    { $limit: MAX_PLACES },
  ]);

  // "Hội An" và "Phố cổ Hội An" cùng ra một toạ độ: gộp lại để bản đồ không có 2 điểm chồng nhau
  const byPlace = new Map();
  const unlocated = [];

  groups.forEach((group) => {
    const coords = findPlaceCoords(group.name);
    if (!coords) {
      unlocated.push({ name: group.name, postCount: group.postCount });
      return;
    }

    const current = byPlace.get(coords.name);
    if (!current) {
      byPlace.set(coords.name, {
        ...coords,
        postCount: group.postCount,
        totalCost: group.totalCost,
        lastTravelDate: group.lastTravelDate,
        latestPost: group.latestPost,
        locations: [group.name],
      });
      return;
    }

    current.postCount += group.postCount;
    current.totalCost += group.totalCost;
    current.locations.push(group.name);
    if (group.lastTravelDate > current.lastTravelDate) {
      current.lastTravelDate = group.lastTravelDate;
      current.latestPost = group.latestPost;
    }
  });

  const places = [...byPlace.values()].sort((a, b) => b.postCount - a.postCount);
  res.json({ places, unlocated });
};

// PATCH /api/users/me  (body: { name?, bio? } – đã validate ở user.validator.js)
export const updateMe = async (req, res) => {
  const user = req.user;
  PROFILE_FIELDS.forEach((key) => {
    if (req.body[key] !== undefined) user[key] = req.body[key];
  });
  await user.save();
  res.json({ user: toMe(user) });
};

// PATCH /api/users/me/avatar  (multipart, trường "avatar")
export const updateMyAvatar = async (req, res) => {
  const user = req.user;
  const oldAvatar = user.avatar;

  user.avatar = req.avatarPath;
  try {
    await user.save();
  } catch (err) {
    await removeAvatarFile(req.avatarPath); // lưu lỗi thì xoá ảnh vừa upload
    throw err;
  }

  await removeAvatarFile(oldAvatar);
  res.json({ user: toMe(user) });
};
