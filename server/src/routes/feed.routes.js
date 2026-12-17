import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import { getFeed } from '../controllers/feed.controller.js';

// TV4 – Bảng tin
// GET /api/feed?page=&limit=  → { items, page, hasMore }
const router = Router();

router.get('/', authenticate, getFeed);

export default router;
