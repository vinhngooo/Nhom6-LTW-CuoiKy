import { Router } from 'express';
import { followUser, unfollowUser, checkFollowing, getSuggestions } from '../controllers/follows.controller.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.post('/', authenticate, followUser);
router.get('/suggestions', authenticate, getSuggestions);
router.delete('/:userId', authenticate, unfollowUser);
router.get('/:userId', authenticate, checkFollowing);

export default router;
