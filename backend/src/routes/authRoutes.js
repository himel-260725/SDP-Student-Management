import { Router } from 'express';
import {
  login,
  register,
  claimControllerPassword,
  applyAsController,
  getControllerApplications,
  reviewControllerApplication,
  me
} from '../controllers/authController.js';
import { requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.post('/claim-password', claimControllerPassword);
router.post('/apply-controller', applyAsController);
router.get(
  '/controller-applications',
  requireRole('administrator', 'controller'),
  getControllerApplications
);
router.post(
  '/controller-applications/:id/review',
  requireRole('administrator', 'controller'),
  reviewControllerApplication
);
router.get('/me', me);

export default router;
