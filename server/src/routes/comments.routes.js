import { Router } from 'express';
import { authenticate } from '../services/teammates.js';
import { deleteComment } from '../controllers/comment.controller.js';

// TV4 – Bình luận
// DELETE /api/comments/:id  (chủ bình luận hoặc admin)
const router = Router();

router.delete('/:id', authenticate, deleteComment);

export default router;
