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

const UPLOAD_PREFIX = '/uploads/posts/';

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

export const removeUploadedImages = async (paths = []) => {
  if (!Array.isArray(paths) || paths.length === 0) return;
  const uniquePaths = [...new Set(paths)];
  await Promise.all(
    uniquePaths.map((p) => {
      if (typeof p !== 'string' || !p.startsWith(UPLOAD_PREFIX)) return Promise.resolve();
      const filename = p.slice(UPLOAD_PREFIX.length);
      if (!filename || filename === '.' || filename === '..' || /[/\\]/.test(filename)) {
        return Promise.resolve();
      }
      const file = path.join(UPLOAD_DIR, filename);
      return fs.promises.unlink(file).catch(() => {});
    }),
  );
};

const uploadPostImages = (req, res, next) => {
  upload(req, res, async (err) => {
    const uploaded = (req.files ?? []).map((f) => `${UPLOAD_PREFIX}${f.filename}`);
    if (!err) {
      req.imagePaths = uploaded;
      return next();
    }

    let nextErr = err;
    if (err instanceof multer.MulterError) {
      switch (err.code) {
        case 'LIMIT_FILE_SIZE':
          nextErr = new AppError(`Mỗi ảnh tối đa ${MAX_IMAGE_SIZE / 1024 / 1024}MB`, 400);
          break;
        case 'LIMIT_FILE_COUNT':
          nextErr = new AppError(`Tối đa ${MAX_IMAGES} ảnh cho mỗi bài viết`, 400);
          break;
        case 'LIMIT_UNEXPECTED_FILE':
          nextErr =
            err.field === IMAGE_FIELD
              ? new AppError(`Tối đa ${MAX_IMAGES} ảnh cho mỗi bài viết`, 400)
              : new AppError(`Sai tên trường upload, phải dùng "${IMAGE_FIELD}"`, 400);
          break;
        default:
          nextErr = new AppError(`Lỗi upload: ${err.message}`, 400);
      }
    }

    try {
      await removeUploadedImages(uploaded);
    } finally {
      next(nextErr);
    }
  });
};

export default uploadPostImages;