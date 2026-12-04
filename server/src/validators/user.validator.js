import { body } from 'express-validator';

// Chỉ cho sửa 2 trường này qua PATCH /api/users/me.
// Email, mật khẩu, quyền... không được đổi ở đây.
export const PROFILE_FIELDS = ['name', 'bio'];

export const updateMeRules = [
  body().custom((value) => {
    const keys = Object.keys(value ?? {});
    if (keys.length === 0) throw new Error('Không có thông tin nào để cập nhật');
    const invalid = keys.filter((key) => !PROFILE_FIELDS.includes(key));
    if (invalid.length) throw new Error(`Không được sửa trường: ${invalid.join(', ')}`);
    return true;
  }),
  body('name')
    .optional()
    .isString()
    .withMessage('Tên phải là chuỗi')
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Tên từ 2 đến 50 ký tự'),
  body('bio')
    .optional()
    .isString()
    .withMessage('Giới thiệu phải là chuỗi')
    .bail()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Giới thiệu tối đa 300 ký tự'),
];
