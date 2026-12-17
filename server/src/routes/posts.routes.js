import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import optionalAuth from '../middlewares/optionalAuth.js';
import uploadPostImages from '../middlewares/uploadPostImages.js';
import canViewPost from '../middlewares/canViewPost.js';
import postOwnerOrAdmin, { postOwnerOnly } from '../middlewares/postOwnerOrAdmin.js';
import {
  listPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
} from '../controllers/posts.controller.js';

// TV3 – Bài viết & Tìm kiếm
// GET /api/posts?q=&location=&hashtag=&page=&limit= | POST /api/posts
// GET /api/posts/:id | PUT /api/posts/:id | DELETE /api/posts/:id
const router = Router();

router
  .route('/')
  .get(optionalAuth, listPosts)
  .post(authenticate, uploadPostImages, createPost);

router
  .route('/:id')
  .get(optionalAuth, canViewPost, getPost)
  .put(authenticate, postOwnerOnly, uploadPostImages, updatePost)
  .delete(authenticate, postOwnerOrAdmin, deletePost);

export default router;