import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';

// TV3 – Bài viết & Tìm kiếm
// GET /api/posts?q=&location=&hashtag=&page=&limit= | POST /api/posts
// GET /api/posts/:id | PUT /api/posts/:id | DELETE /api/posts/:id
const router = Router();

router.use(notImplemented('TV3'));

export default router;
