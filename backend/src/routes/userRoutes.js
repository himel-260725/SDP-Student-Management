import { Router } from 'express';
import { getUsers, getUserById, updateUser } from '../controllers/userController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/users', requireRole('administrator', 'controller'), getUsers);
router.get('/users/:id', requireAuth, getUserById);
router.put('/users/:id', requireAuth, updateUser);

export default router;
