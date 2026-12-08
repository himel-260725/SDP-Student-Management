import { Router } from 'express';
import {
  getGallery,
  likeGalleryItem,
  createGalleryItem,
  deleteGalleryItem
} from '../controllers/galleryController.js';
import { requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getGallery);
router.post('/:id/like', likeGalleryItem);
router.post('/', requireRole('administrator', 'controller'), createGalleryItem);
router.delete('/:id', requireRole('administrator', 'controller'), deleteGalleryItem);

export default router;
