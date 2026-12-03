import { Router } from 'express';
import { register, login } from '../controllers/auth.controller.js';

// TV2 – Xác thực
// POST /api/auth/register | POST /api/auth/login | GET /api/auth/me
const router = Router();

router.post('/register', register);
router.post('/login', login);

export default router;
