import express from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { createLeaveType, getLeaveTypes, updateLeaveType, deleteLeaveType } from '../../controllers/hr/leaveTypeController.js';

const router = express.Router();

router.use(protect);
router.use(authorize('ADMIN'));

router.post('/', createLeaveType);
router.get('/', getLeaveTypes);
router.put('/:id', updateLeaveType);
router.delete('/:id', deleteLeaveType);

export default router;
