import { Router } from 'express';
import {
  getClubs,
  getClubById,
  getClubApplications,
  submitClubApplication,
  approveClubApplication,
  rejectClubApplication,
  deleteClubApplication
} from '../controllers/clubController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/applications', getClubApplications);
router.post('/applications', requireAuth, submitClubApplication);
router.patch(
  '/applications/:id/approve',
  requireRole('administrator', 'controller'),
  approveClubApplication
);
router.post(
  '/applications/:id/approve',
  requireRole('administrator', 'controller'),
  approveClubApplication
);
router.patch(
  '/applications/:id/reject',
  requireRole('administrator', 'controller'),
  rejectClubApplication
);
router.post(
  '/applications/:id/reject',
  requireRole('administrator', 'controller'),
  rejectClubApplication
);
router.delete(
  '/applications/:id',
  requireRole('administrator', 'controller'),
  deleteClubApplication
);

router.get('/', getClubs);
router.get('/:id', getClubById);

export default router;
