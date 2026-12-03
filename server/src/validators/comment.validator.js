import { body, validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

export const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const details = result.array().map(({ path, msg }) => ({ field: path, message: msg }));
  throw new AppError('Dữ liệu không hợp lệ', 400, details);
};

export const commentRules = [
  body('content').isString().withMessage('Nội dung phải là chuỗi').bail().trim().isLength({ min: 1, max: 1000 }).withMessage('Nội dung từ 1 đến 1000 ký tự'),
  body('parentComment').optional({ values: 'null' }).isMongoId().withMessage('parentComment không hợp lệ'),
];
