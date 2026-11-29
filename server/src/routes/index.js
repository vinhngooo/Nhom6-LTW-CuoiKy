import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './users.routes.js';
import followRoutes from './follows.routes.js';
import likeRoutes from './likes.routes.js';
import postCommentRoutes from './postComments.routes.js';
import postRoutes from './posts.routes.js';
import commentRoutes from './comments.routes.js';
import feedRoutes from './feed.routes.js';
import notificationRoutes from './notifications.routes.js';
import reportRoutes from './reports.routes.js';
import adminRoutes from './admin.routes.js';

// Bảng gắn router — đã khai báo sẵn cho cả nhóm, mỗi người chỉ sửa file route của mình.
const router = Router();

router.use('/auth', authRoutes); //                         TV2
router.use('/users', userRoutes); //                        TV1 (hồ sơ) + TV2 (followers/following)
router.use('/follows', followRoutes); //                    TV2
// Route lồng phải khai báo TRƯỚC '/posts'
router.use('/posts/:postId/likes', likeRoutes); //          TV4
router.use('/posts/:postId/comments', postCommentRoutes); //TV4
router.use('/posts', postRoutes); //                        TV3
router.use('/comments', commentRoutes); //                  TV4
router.use('/feed', feedRoutes); //                         TV4
router.use('/notifications', notificationRoutes); //        TV5
router.use('/reports', reportRoutes); //                    TV5
router.use('/admin', adminRoutes); //                       TV5

export default router;
