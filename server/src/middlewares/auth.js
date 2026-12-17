import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

// Đọc token từ header "Authorization: Bearer <token>", gắn user vào req.user
export const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new AppError('Vui lòng đăng nhập', 401);
    }

    // Token sai hoặc hết hạn: jwt.verify ném lỗi, errorHandler đổi thành 401
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // Tra DB để biết tài khoản còn tồn tại và có bị khóa sau khi token được cấp không
    const user = await User.findById(payload.id);
    if (!user) throw new AppError('Tài khoản không tồn tại', 401);
    if (user.status === 'locked') throw new AppError('Tài khoản đã bị khóa', 403);

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

// authorize('admin') hoặc authorize('member', 'admin'): chạy SAU authenticate
export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('Bạn không có quyền thực hiện thao tác này', 403));
    }
    return next();
  };