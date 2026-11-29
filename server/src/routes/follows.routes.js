import { Router } from 'express';
import notImplemented from '../middlewares/notImplemented.js';

// TV2 – Theo dõi
// POST /api/follows  (body: { userId }) | DELETE /api/follows/:userId
const router = Router();

router.use(notImplemented('TV2'));

export default router;
