import { Router } from 'express';
import { followUser, unfollowUser } from '../controllers/follows.controller.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.post('/', authenticate, followUser);
router.delete('/:userId', authenticate, unfollowUser);

export default router;
