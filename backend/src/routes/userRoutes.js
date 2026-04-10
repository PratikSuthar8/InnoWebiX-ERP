import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getUsers, getUser, createUser, updateUser, deleteUser, updateUserRoles } from '../controllers/userController.js';

const router = express.Router();

router.use(protect);
router.use(authorize('ADMIN'));

router.get('/', getUsers);
router.get('/:id', getUser);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
router.put('/:id/roles', updateUserRoles);

export default router;
