import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

// Chạy sau các luật express-validator: có lỗi thì trả 400 kèm danh sách { field, message }
// (cùng dạng với lỗi ValidationError của Mongoose trong errorHandler)
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const details = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path || undefined, // lỗi chung của cả body thì không có field
    message: err.msg,
  }));
  return next(new AppError('Dữ liệu không hợp lệ', 400, details));
};

export default validate;
