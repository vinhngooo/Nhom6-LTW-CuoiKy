import path from 'node:path';
import multer from 'multer';
import AppError from '../utils/AppError.js';
import { removeImages, saveImages } from '../services/imageStorage.service.js';

// Ảnh giữ trong bộ nhớ (memoryStorage) rồi lưu vào MongoDB GridFS, không ghi ra ổ đĩa:
// ổ đĩa Render bản miễn phí bị xoá mỗi lần server khởi động lại.

export const MAX_IMAGES = 6;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const IMAGE_FIELD = 'images';

const ALLOWED_MIME = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};


const fileFilter = (req, file, cb) => {
  const exts = ALLOWED_MIME[file.mimetype];
  const ext = path.extname(file.originalname).toLowerCase();
  if (!exts || !exts.includes(ext)) {
    return cb(new AppError(`File "${file.originalname}" không hợp lệ. Chỉ nhận ảnh JPG, PNG hoặc WEBP`, 400));
  }
  cb(null, true);
};

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: MAX_IMAGE_SIZE, files: MAX_IMAGES },
}).array(IMAGE_FIELD, MAX_IMAGES);

// Xoá ảnh bài viết theo đường dẫn "/uploads/posts/..." (posts.controller dùng)
export const removeUploadedImages = removeImages;

const uploadPostImages = (req, res, next) => {
  upload(req, res, async (err) => {
    if (!err) {
      try {
        req.imagePaths = await saveImages(req.files ?? [], 'posts');
        return next();
      } catch (saveErr) {
        return next(saveErr);
      }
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

    next(nextErr);
  });
};

export default uploadPostImages;