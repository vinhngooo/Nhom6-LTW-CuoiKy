import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import AppError from '../utils/AppError.js';

// TV1 – upload ảnh đại diện: 1 ảnh, chỉ JPG/PNG/WEBP, tối đa 2 MB

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const AVATAR_FIELD = 'avatar';
export const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
export const AVATAR_URL_PREFIX = '/uploads/avatars/';

const ALLOWED_MIME = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};

const AVATAR_DIR = path.join(__dirname, '..', '..', 'uploads', 'avatars');
fs.mkdirSync(AVATAR_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, AVATAR_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

// Kiểm tra cả kiểu MIME lẫn đuôi file
const fileFilter = (req, file, cb) => {
  const exts = ALLOWED_MIME[file.mimetype];
  const ext = path.extname(file.originalname).toLowerCase();
  if (!exts || !exts.includes(ext)) {
    return cb(new AppError('Ảnh đại diện chỉ nhận JPG, PNG hoặc WEBP', 400));
  }
  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_AVATAR_SIZE, files: 1 },
}).single(AVATAR_FIELD);

const uploadAvatar = (req, res, next) => {
  upload(req, res, (err) => {
    if (!err) {
      if (!req.file) return next(new AppError(`Chưa chọn ảnh (trường "${AVATAR_FIELD}")`, 400));
      req.avatarPath = `${AVATAR_URL_PREFIX}${req.file.filename}`;
      return next();
    }
    if (err instanceof AppError) return next(err);
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') return next(new AppError('Ảnh đại diện tối đa 2 MB', 400));
      if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
        return next(new AppError(`Chỉ gửi 1 ảnh, tên trường là "${AVATAR_FIELD}"`, 400));
      }
      return next(new AppError(`Lỗi upload: ${err.message}`, 400));
    }
    return next(err);
  });
};

// Xoá file ảnh đại diện cũ (chỉ xoá ảnh do server lưu, bỏ qua link ngoài)
export const removeAvatarFile = async (avatarPath) => {
  if (!avatarPath?.startsWith(AVATAR_URL_PREFIX)) return;
  const file = path.join(AVATAR_DIR, path.basename(avatarPath));
  await fs.promises.unlink(file).catch(() => {});
};

export default uploadAvatar;
