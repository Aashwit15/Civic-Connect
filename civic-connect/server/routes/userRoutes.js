import express from 'express';
import { getUsers, createUser, updateUserStatus, deleteUser } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(protect, authorize('admin'));
router.get('/', getUsers);
router.post('/', createUser); // Admin-created accounts are always officers.
router.put('/:id', updateUserStatus);
router.delete('/:id', deleteUser);
export default router;
