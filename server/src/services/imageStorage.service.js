import crypto from 'node:crypto';
import path from 'node:path';
import mongoose from 'mongoose';

// Lưu ảnh upload vào MongoDB (GridFS) thay vì ổ đĩa server.
// Render bản miễn phí xoá ổ đĩa mỗi lần server khởi động lại, nên ảnh lưu file sẽ mất; GridFS thì còn cùng database.
// Đường dẫn ảnh giữ dạng cũ "/uploads/<thư mục>/<tên file>", client không phải đổi gì.
// Tên file trong GridFS là "<thư mục>/<tên file>", VD "posts/1797607883151-c965a56b44eb.jpeg".

const BUCKET_NAME = 'uploads';
const URL_PREFIX = '/uploads/';
export const IMAGE_FOLDERS = ['posts', 'avatars'];

// Ảnh không bao giờ bị ghi đè (tên file luôn mới), nên cho trình duyệt cache lâu
const CACHE_CONTROL = 'public, max-age=31536000, immutable';

const getBucket = () => {
  const { db } = mongoose.connection;
  if (!db) throw new Error('Chưa kết nối MongoDB');
  return new mongoose.mongo.GridFSBucket(db, { bucketName: BUCKET_NAME });
};

// "/uploads/posts/abc.jpg" -> "posts/abc.jpg". Đường dẫn lạ (link ngoài, có "..") trả về null.
const toFilename = (url) => {
  if (typeof url !== 'string' || !url.startsWith(URL_PREFIX)) return null;
  const [folder, name, ...rest] = url.slice(URL_PREFIX.length).split('/');
  if (rest.length || !IMAGE_FOLDERS.includes(folder)) return null;
  if (!name || name === '.' || name === '..' || name.includes('\\')) return null;
  return `${folder}/${name}`;
};

// Lưu một file Multer (memoryStorage, có buffer) vào GridFS, trả về đường dẫn "/uploads/..."
export const saveImage = (file, folder) =>
  new Promise((resolve, reject) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `${folder}/${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    const stream = getBucket().openUploadStream(filename, {
      metadata: { contentType: file.mimetype },
    });
    stream.once('error', reject);
    stream.once('finish', () => resolve(`${URL_PREFIX}${filename}`));
    stream.end(file.buffer);
  });

// Lưu nhiều ảnh. Hỏng giữa chừng thì xoá các ảnh đã lưu rồi báo lỗi.
export const saveImages = async (files, folder) => {
  const saved = [];
  try {
    for (const file of files) {
      saved.push(await saveImage(file, folder));
    }
    return saved;
  } catch (err) {
    await removeImages(saved);
    throw err;
  }
};

// Xoá ảnh theo đường dẫn "/uploads/...". Bỏ qua link ngoài và ảnh không còn tồn tại.
export const removeImages = async (urls = []) => {
  if (!Array.isArray(urls) || urls.length === 0) return;
  const filenames = [...new Set(urls.map(toFilename).filter(Boolean))];
  if (filenames.length === 0) return;

  const bucket = getBucket();
  const files = await bucket.find({ filename: { $in: filenames } }, { projection: { _id: 1 } }).toArray();
  await Promise.all(files.map((f) => bucket.delete(f._id).catch(() => {})));
};

// GET /uploads/:folder/:name -> trả ảnh từ GridFS
export const serveImage = async (req, res, next) => {
  const filename = toFilename(`${URL_PREFIX}${req.params.folder}/${req.params.name}`);
  if (!filename) return next();

  try {
    const bucket = getBucket();
    const [file] = await bucket.find({ filename }).sort({ uploadDate: -1 }).limit(1).toArray();
    if (!file) return next();

    res.set({
      'Content-Type': file.metadata?.contentType ?? 'application/octet-stream',
      'Content-Length': file.length,
      'Cache-Control': CACHE_CONTROL,
      ETag: `"${file._id}"`,
    });
    if (req.fresh) return res.status(304).end();

    const stream = bucket.openDownloadStream(file._id);
    stream.once('error', next);
    return stream.pipe(res);
  } catch (err) {
    return next(err);
  }
};
