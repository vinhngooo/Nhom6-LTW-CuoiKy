import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import apiRouter from './routes/index.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';
import { serveImage } from './services/imageStorage.service.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

// CLIENT_URL có thể ghi nhiều địa chỉ, cách nhau dấu phẩy. Bỏ dấu "/" cuối để khỏi lệch với header Origin.
const allowedOrigins = (process.env.CLIENT_URL ?? 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Ảnh upload: lấy từ MongoDB GridFS. Không có trong GridFS thì tìm tiếp trong thư mục server/uploads
// (ảnh lưu kiểu cũ trên máy chạy local trước khi chuyển sang GridFS).
app.get('/uploads/:folder/:name', serveImage);
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api', apiRouter);

// Luôn để cuối cùng
app.use(notFound);
app.use(errorHandler);

export default app;
