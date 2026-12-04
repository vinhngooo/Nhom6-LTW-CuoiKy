// Điểm nối giữa phần của TV4 với phần của các thành viên khác.
// Các file TV2/TV3/TV5 có thể chưa được merge vào nhánh của bạn, nên mọi thứ "mượn" của người khác
// đều đi qua file này. Khi họ merge xong, code tự dùng đồ thật, không cần sửa gì.
//
//   TV2 → middlewares/auth.js          export { authenticate, authorize }
//   TV2 → models/User.js              (chỉ cần được đăng ký để populate tên/avatar)
//   TV2 → models/Follow.js             fields: follower, following
//   TV3 → models/Post.js               fields: author, likeCount, commentCount, createdAt
//   TV5 → services/notification.service.js   export { createNotification }
import jwt from 'jsonwebtoken';
import AppError from '../utils/AppError.js';

// Import module của người khác, thiếu file thì trả null (lỗi khác vẫn ném ra bình thường)
const tryImport = async (relativePath) => {
  try {
    return await import(relativePath);
  } catch (error) {
    const missing = error.code === 'ERR_MODULE_NOT_FOUND' && error.message.includes(relativePath.split('/').pop());
    if (missing) return null;
    throw error;
  }
};

await tryImport('../models/User.js'); // chỉ để đăng ký model User cho populate('author')
const authModule = await tryImport('../middlewares/auth.js');
const postModule = await tryImport('../models/Post.js');
const followModule = await tryImport('../models/Follow.js');
const notificationModule = await tryImport('./notification.service.js');

// Đổi tên field ở đây nếu model của TV2 đặt khác
export const FOLLOW_FIELDS = { follower: 'follower', following: 'following' };

// Bản tạm khi TV2 chưa có middleware: đọc JWT, chấp nhận payload { id | _id | userId | sub, role }
const fallbackAuthenticate = (req, res, next) => {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new AppError('Bạn cần đăng nhập', 401);

  const payload = jwt.verify(token, process.env.JWT_SECRET);
  const id = payload.id ?? payload._id ?? payload.userId ?? payload.sub;
  req.user = { id, _id: id, role: payload.role ?? 'user' };
  next();
};

export const authenticate = authModule?.authenticate ?? fallbackAuthenticate;

// Id người dùng hiện tại dưới dạng chuỗi, bất kể TV2 gắn req.user.id hay req.user._id
export const currentUserId = (req) => String(req.user?.id ?? req.user?._id);
export const isAdmin = (req) => req.user?.role === 'admin';

export const Post = postModule?.default ?? postModule?.Post ?? null;
export const Follow = followModule?.default ?? followModule?.Follow ?? null;

export const requireModel = (model, name, owner) => {
  if (!model) throw new AppError(`Chưa có model ${name} (${owner}). Hãy merge phần của ${owner} vào trước.`, 501);
  return model;
};

// Gọi hàm thông báo của TV5; lỗi hoặc chưa có thì bỏ qua để không làm hỏng thao tác thích/bình luận
export const notify = async (payload) => {
  if (!notificationModule?.createNotification) return;
  if (String(payload.recipient) === String(payload.sender)) return; // không tự thông báo cho chính mình
  try {
    await notificationModule.createNotification(payload);
  } catch (error) {
    console.error('createNotification lỗi:', error.message);
  }
};
