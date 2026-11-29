import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';

// TV5 – Thông báo
// GET /api/notifications | GET /api/notifications/unread-count
// PATCH /api/notifications/:id/read | PATCH /api/notifications/read-all
const router = Router();

router.use(notImplemented('TV5'));

export default router;
