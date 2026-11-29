import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';

// TV4 – Thích
// POST /api/posts/:postId/likes | DELETE /api/posts/:postId/likes
// mergeParams để đọc được req.params.postId
const router = Router({ mergeParams: true });

router.use(notImplemented('TV4'));

export default router;
