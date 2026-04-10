import express from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { createLeaveRequest, getLeaveRequests, getLeaveRequest, approveLeaveRequest, rejectLeaveRequest, cancelLeaveRequest } from '../../controllers/hr/leaveRequestController.js';

const router = express.Router();

router.use(protect);

router.post('/', createLeaveRequest);
router.get('/', getLeaveRequests);
router.get('/:id', getLeaveRequest);
router.post('/:id/approve', authorize('ADMIN', 'MANAGER'), approveLeaveRequest);
router.post('/:id/reject', authorize('ADMIN', 'MANAGER'), rejectLeaveRequest);
router.post('/:id/cancel', cancelLeaveRequest);

export default router;
