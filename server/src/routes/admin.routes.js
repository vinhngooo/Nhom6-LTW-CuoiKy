import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth.js';
import {
  getReports,
  resolveReport,
  getUsers,
  toggleLockUser,
  getTopLocations,
} from '../controllers/admin.controller.js';

const router = Router();

// Bắt buộc đăng nhập và có quyền admin cho toàn bộ route bên dưới
router.use(authenticate, authorize('admin'));

router.get('/reports', getReports);
router.patch('/reports/:id', resolveReport);
router.get('/users', getUsers);
router.patch('/users/:id/lock', toggleLockUser);
router.get('/stats/locations', getTopLocations);

export default router;