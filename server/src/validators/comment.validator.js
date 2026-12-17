import { body } from 'express-validator';

export const commentRules = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Nội dung bình luận không được để trống')
    .isLength({ max: 1000 })
    .withMessage('Bình luận tối đa 1000 ký tự'),
  body('parentComment')
    .optional({ nullable: true })
    .isMongoId()
    .withMessage('parentComment không hợp lệ'),
];
