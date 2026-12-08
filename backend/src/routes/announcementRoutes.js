import { Router } from 'express';
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement
} from '../controllers/announcementController.js';
import { requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getAnnouncements);
router.post('/', requireRole('administrator', 'controller'), createAnnouncement);
router.put('/:id', requireRole('administrator', 'controller'), updateAnnouncement);
router.patch('/:id', requireRole('administrator', 'controller'), updateAnnouncement);
router.delete('/:id', requireRole('administrator', 'controller'), deleteAnnouncement);

export default router;
