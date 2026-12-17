import { Router } from 'express';
import { getFollowers, getFollowing } from '../controllers/follows.controller.js';
import {
  getUserPlaces,
  getUserPosts,
  getUserProfile,
  getUserStats,
  updateMe,
  updateMyAvatar,
} from '../controllers/users.controller.js';
import { authenticate } from '../middlewares/auth.js';
import optionalAuth from '../middlewares/optionalAuth.js';
import uploadAvatar from '../middlewares/uploadAvatar.js';
import validate from '../middlewares/validate.js';
import { updateMeRules } from '../validators/user.validator.js';

const router = Router();

// TV1 – Trang cá nhân. Route "/me" phải khai báo TRƯỚC "/:id"
router.patch('/me', authenticate, updateMeRules, validate, updateMe);
router.patch('/me/avatar', authenticate, uploadAvatar, updateMyAvatar);
router.get('/:id', getUserProfile);
router.get('/:id/posts', optionalAuth, getUserPosts);
router.get('/:id/stats', optionalAuth, getUserStats);
router.get('/:id/places', optionalAuth, getUserPlaces);

// TV2 – Theo dõi (khách cũng xem được nên không cần authenticate)
router.get('/:id/followers', getFollowers);
router.get('/:id/following', getFollowing);

export default router;
