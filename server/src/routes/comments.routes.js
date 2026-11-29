import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';

// TV4 – Bình luận
// DELETE /api/comments/:id
const router = Router();

router.use(notImplemented('TV4'));

export default router;
