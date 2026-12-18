import Post, { MAX_POST_IMAGES } from '../models/Post.js';
import { buildVisibleFilter } from '../middlewares/canViewPost.js';
import { removeUploadedImages } from '../middlewares/uploadPostImages.js';
import { attachLikedByMe, removePostInteractions } from '../services/like.service.js';
import { removePostNotifications } from '../services/notification.service.js';
import AppError from '../utils/AppError.js';

const AUTHOR_FIELDS = 'name avatar';
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const cleanText = (v) => String(v ?? '').normalize('NFC').trim();
const normalizeOptionalText = (v) => (typeof v === 'string' ? v.normalize('NFC').trim() : v);
const toArray = (v) => {
  if (v === undefined) return [];
  return Array.isArray(v) ? v : [v];
};
const splitTags = (v) =>
  toArray(v)
    .flatMap((item) => String(item).normalize('NFC').split(/[,\s]+/))
    .map((t) => t.replace(/^#+/, '').trim().toLowerCase())
    .filter(Boolean);
const toPositiveInt = (v, fallback) => {
  const n = Number.parseInt(v, 10);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};
const getUserId = (user) => user?._id ?? user?.id;

export const listPosts = async (req, res) => {
  const page = toPositiveInt(req.query.page, 1);
  const limit = Math.min(toPositiveInt(req.query.limit, DEFAULT_LIMIT), MAX_LIMIT);

  const conditions = [await buildVisibleFilter(req.user)];

  const q = cleanText(req.query.q);
  if (q) {
    const re = new RegExp(escapeRegex(q), 'i');
    conditions.push({ $or: [{ title: re }, { content: re }, { location: re }] });
  }

  const location = cleanText(req.query.location);
  if (location) {
    conditions.push({ location: { $regex: escapeRegex(location), $options: 'i' } });
  }

  const tags = splitTags(req.query.hashtag);
  if (tags.length) conditions.push({ hashtags: { $in: tags } });

  const nonEmpty = conditions.filter((c) => Object.keys(c).length > 0);
  const filter = nonEmpty.length ? { $and: nonEmpty } : {};

  const [rawItems, total] = await Promise.all([
    Post.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', AUTHOR_FIELDS)
      .lean(),
    Post.countDocuments(filter),
  ]);

  const items = await attachLikedByMe(rawItems, getUserId(req.user));

  res.json({
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasMore: page * limit < total,
  });
};

export const getPost = async (req, res) => {
  await req.post.populate('author', AUTHOR_FIELDS);
  const [post] = await attachLikedByMe([req.post.toObject()], getUserId(req.user));
  res.json({ post });
};

export const createPost = async (req, res) => {
  const { title, content, location, travelDate, cost, visibility, hashtags } = req.body ?? {};

  try {
    const post = await Post.create({
      title: normalizeOptionalText(title),
      content: normalizeOptionalText(content),
      location: normalizeOptionalText(location),
      travelDate,
      cost: cost === '' ? undefined : cost,
      visibility,
      hashtags: splitTags(hashtags),
      images: req.imagePaths ?? [],
      author: getUserId(req.user),
    });
    await post.populate('author', AUTHOR_FIELDS);
    res.status(201).json({ post: { ...post.toObject(), likedByMe: false } });
  } catch (err) {
    await removeUploadedImages(req.imagePaths);
    throw err;
  }
};

export const updatePost = async (req, res) => {
  const post = req.post;
  const body = req.body ?? {};
  const newImages = req.imagePaths ?? [];

  try {
    ['title', 'content', 'location'].forEach((key) => {
      if (body[key] !== undefined) post[key] = normalizeOptionalText(body[key]);
    });
    ['travelDate', 'visibility'].forEach((key) => {
      if (body[key] !== undefined) post[key] = body[key];
    });
    if (body.cost !== undefined) post.cost = body.cost === '' ? 0 : body.cost;
    if (body.hashtags !== undefined) post.hashtags = splitTags(body.hashtags);

    const removed = [
      ...new Set(toArray(body.removeImages).filter((p) => post.images.includes(p))),
    ];
    const nextImages = [...post.images.filter((p) => !removed.includes(p)), ...newImages];
    if (nextImages.length > MAX_POST_IMAGES) {
      throw new AppError(`Tối đa ${MAX_POST_IMAGES} ảnh cho mỗi bài viết`, 400);
    }
    post.images = nextImages;

    await post.save();
    await removeUploadedImages(removed);
    await post.populate('author', AUTHOR_FIELDS);
    const [postWithLike] = await attachLikedByMe([post.toObject()], getUserId(req.user));
    res.json({ post: postWithLike });
  } catch (err) {
    await removeUploadedImages(newImages);
    throw err;
  }
};

export const deletePost = async (req, res) => {
  const post = req.post;
  await post.deleteOne();
  await Promise.all([
    removePostInteractions(post._id),
    removePostNotifications(post._id),
    removeUploadedImages(post.images),
  ]);
  res.json({ message: 'Đã xoá bài viết' });
};