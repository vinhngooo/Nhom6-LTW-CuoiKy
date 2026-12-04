import { Router } from 'express';
import { register, login, me } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.js'; //tv2

// TV2 – Xác thực
// POST /api/auth/register | POST /api/auth/login | GET /api/auth/me
const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, me);

export default router;
