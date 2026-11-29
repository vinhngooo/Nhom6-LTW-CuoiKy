import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';

// TV5 – Báo cáo vi phạm
// POST /api/reports (body: { postId, reason })
const router = Router();

router.use(notImplemented('TV5'));

export default router;
