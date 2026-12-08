import { Router } from 'express';
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  approveRegistration,
  rejectRegistration,
  deleteRegistration
} from '../controllers/eventController.js';
import { requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Public event discovery & student registration
router.get('/', getEvents);
router.get('/:id', getEventById);
router.post('/:id/register', registerForEvent);

// Protected Event Controller & Administrator operations
router.post('/', requireRole('administrator', 'controller'), createEvent);
router.put('/:id', requireRole('administrator', 'controller'), updateEvent);
router.delete('/:id', requireRole('administrator', 'controller'), deleteEvent);

router.post('/:id/approve', requireRole('administrator', 'controller'), approveRegistration);
router.post(
  '/:id/registrations/:regId/approve',
  requireRole('administrator', 'controller'),
  approveRegistration
);
router.post(
  '/:id/registrations/:regId/reject',
  requireRole('administrator', 'controller'),
  rejectRegistration
);
router.delete(
  '/:id/registrations/:regId',
  requireRole('administrator', 'controller'),
  deleteRegistration
);

export default router;
