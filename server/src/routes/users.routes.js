import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';

// TV1 – Trang cá nhân
// GET /api/users/:id | PATCH /api/users/me | PATCH /api/users/me/avatar
// GET /api/users/:id/posts | GET /api/users/:id/stats
// TV2 – Theo dõi
// GET /api/users/:id/followers | GET /api/users/:id/following
const router = Router();

router.use(notImplemented('TV1, TV2'));

export default router;
