import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import { createReport } from '../controllers/report.controller.js';

const router = Router();

router.post('/', authenticate, createReport);

export default router;