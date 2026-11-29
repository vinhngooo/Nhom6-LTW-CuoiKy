import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';

// TV5 – Admin (toàn bộ router dùng authenticate + authorize('admin') của TV2)
// GET /api/admin/reports | PATCH /api/admin/reports/:id
// GET /api/admin/users | PATCH /api/admin/users/:id/lock
// GET /api/admin/stats/locations
const router = Router();

router.use(notImplemented('TV5'));

export default router;
