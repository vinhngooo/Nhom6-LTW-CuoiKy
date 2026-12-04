import { Router } from 'express';
import { followUser, unfollowUser, checkFollowing } from '../controllers/follows.controller.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.post('/', authenticate, followUser);
router.delete('/:userId', authenticate, unfollowUser);
router.get('/:userId', authenticate, checkFollowing);

export default router;
