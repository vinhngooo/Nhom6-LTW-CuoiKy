import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';

// TV4 – Bình luận của một bài
// GET /api/posts/:postId/comments | POST /api/posts/:postId/comments (body: { content, parentComment? })
const router = Router({ mergeParams: true });

router.use(notImplemented('TV4'));

export default router;
