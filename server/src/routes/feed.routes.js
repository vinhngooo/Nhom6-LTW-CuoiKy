import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';

// TV4 – Bảng tin
// GET /api/feed?page=&limit=  → { items, page, hasMore }
const router = Router();

router.use(notImplemented('TV4'));

export default router;
