import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import optionalAuth from '../middlewares/optionalAuth.js';
import canViewPost from '../middlewares/canViewPost.js';
import validate from '../middlewares/validate.js';
import { commentRules } from '../validators/comment.validator.js';
import { listComments, createComment } from '../controllers/comment.controller.js';

const router = Router({ mergeParams: true });

router.get('/', optionalAuth, canViewPost, listComments);
router.post('/', authenticate, canViewPost, commentRules, validate, createComment);

export default router;
