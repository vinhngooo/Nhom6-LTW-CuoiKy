import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';

// TV2 – Xác thực
// POST /api/auth/register | POST /api/auth/login | GET /api/auth/me
const router = Router();

router.use(notImplemented('TV2'));

export default router;
