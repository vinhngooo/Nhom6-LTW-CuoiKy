import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import uploadPostImages from '../middlewares/uploadPostImages.js';
import canViewPost from '../middlewares/canViewPost.js';
import postOwnerOrAdmin from '../middlewares/postOwnerOrAdmin.js';
import { listPosts, getPost, createPost, updatePost, deletePost } from '../controllers/postController.js';

// TV3 – Bài viết & Tìm kiếm
// GET /api/posts?q=&location=&hashtag=&page=&limit= | POST /api/posts
// GET /api/posts/:id | PUT /api/posts/:id | DELETE /api/posts/:id
const router = Router();

router.use(authenticate);

router.route('/').get(listPosts).post(uploadPostImages, createPost);

router
  .route('/:id')
  .get(canViewPost, getPost)
  .put(postOwnerOrAdmin, uploadPostImages, updatePost)
  .delete(postOwnerOrAdmin, deletePost);

export default router;