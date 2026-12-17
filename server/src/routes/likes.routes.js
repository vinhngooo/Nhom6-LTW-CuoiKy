import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import canViewPost from '../middlewares/canViewPost.js';
import { likePost, unlikePost } from '../controllers/like.controller.js';

const router = Router({ mergeParams: true });

router.post('/', authenticate, canViewPost, likePost);
router.delete('/', authenticate, canViewPost, unlikePost);

export default router;

