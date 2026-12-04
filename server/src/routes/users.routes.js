import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';
import { getFollowers, getFollowing } from '../controllers/follows.controller.js';

// TV1 – Trang cá nhân
const router = Router();

// TV2 – Theo dõi (khách cũng xem được nên không cần authenticate)
router.get('/:id/followers', getFollowers);
router.get('/:id/following', getFollowing);

router.use(notImplemented('TV1, TV2'));

export default router;
