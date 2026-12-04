import { Router } from 'express';
import { authenticate } from '../services/teammates.js';
import { likePost, unlikePost } from '../controllers/like.controller.js';

// TV4 – Thích
// POST /api/posts/:postId/likes | DELETE /api/posts/:postId/likes
// mergeParams để đọc được req.params.postId
const router = Router({ mergeParams: true });

router.post('/', authenticate, likePost);
router.delete('/', authenticate, unlikePost);

export default router;
