import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import AppError from '../utils/AppError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const MAX_IMAGES = 6;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const IMAGE_FIELD = 'images';

const ALLOWED_MIME = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads', 'posts');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const exts = ALLOWED_MIME[file.mimetype];
  const ext = path.extname(file.originalname).toLowerCase();
  if (!exts || !exts.includes(ext)) {
    return cb(new AppError(`File "${file.originalname}" không hợp lệ. Chỉ nhận ảnh JPG, PNG hoặc WEBP`, 400));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_IMAGE_SIZE, files: MAX_IMAGES },
}).array(IMAGE_FIELD, MAX_IMAGES);

const uploadPostImages = (req, res, next) => {
  upload(req, res, (err) => {
    if (!err) {
      req.imagePaths = (req.files ?? []).map((f) => `/uploads/posts/${f.filename}`);
      return next();
    }
    if (err instanceof AppError) return next(err);
    if (err instanceof multer.MulterError) {
      switch (err.code) {
        case 'LIMIT_FILE_SIZE':
          return next(new AppError(`Mỗi ảnh tối đa ${MAX_IMAGE_SIZE / 1024 / 1024}MB`, 400));
        case 'LIMIT_FILE_COUNT':
          return next(new AppError(`Tối đa ${MAX_IMAGES} ảnh cho mỗi bài viết`, 400));
        case 'LIMIT_UNEXPECTED_FILE':
          return next(
            err.field === IMAGE_FIELD
              ? new AppError(`Tối đa ${MAX_IMAGES} ảnh cho mỗi bài viết`, 400)
              : new AppError(`Sai tên trường upload, phải dùng "${IMAGE_FIELD}"`, 400),
          );
        default:
          return next(new AppError(`Lỗi upload: ${err.message}`, 400));
      }
    }
    return next(err);
  });
};

export const removeUploadedImages = async (paths = []) => {
  await Promise.all(
    paths.map((p) => {
      const file = path.join(UPLOAD_DIR, path.basename(p));
      return fs.promises.unlink(file).catch(() => {});
    }),
  );
};

export default uploadPostImages;
