import { body } from 'express-validator';

export const registerRules = [
  body('name')
    .isString().withMessage('Tên phải là chuỗi').bail()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Tên từ 2 đến 50 ký tự'),
  body('email')
    .isString().withMessage('Email phải là chuỗi').bail()
    .trim()
    .isEmail().withMessage('Email không hợp lệ').bail()
    .toLowerCase(),
  body('password')
    .isString().withMessage('Mật khẩu phải là chuỗi').bail()
    .isLength({ min: 6, max: 100 }).withMessage('Mật khẩu tối thiểu 6 ký tự'),
];

export const loginRules = [
  body('email')
    .isString().withMessage('Vui lòng nhập email').bail()
    .trim()
    .toLowerCase()
    .notEmpty().withMessage('Vui lòng nhập email'),
  body('password')
    .isString().withMessage('Vui lòng nhập mật khẩu').bail()
    .notEmpty().withMessage('Vui lòng nhập mật khẩu'),
];