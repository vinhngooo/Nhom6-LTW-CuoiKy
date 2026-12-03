import { Router } from 'express';
import { authenticate } from '../services/teammates.js';
import { listComments, createComment } from '../controllers/comment.controller.js';
import { commentRules, validate } from '../validators/comment.validator.js';

// TV4 – Bình luận của một bài
// GET /api/posts/:postId/comments | POST /api/posts/:postId/comments (body: { content, parentComment? })
const router = Router({ mergeParams: true });

router.get('/', listComments);
router.post('/', authenticate, commentRules, validate, createComment);

export default router;
