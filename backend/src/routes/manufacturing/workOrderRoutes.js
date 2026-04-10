import express from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { createWorkOrder, getWorkOrders, getWorkOrder, startProduction, completeProduction, cancelWorkOrder } from '../../controllers/manufacturing/workOrderController.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('MANAGER', 'ADMIN'), createWorkOrder);
router.get('/', getWorkOrders);
router.get('/:id', getWorkOrder);
router.post('/:id/start', authorize('MANAGER', 'ADMIN'), startProduction);
router.post('/:id/complete', authorize('MANAGER', 'ADMIN'), completeProduction);
router.post('/:id/cancel', authorize('MANAGER', 'ADMIN'), cancelWorkOrder);

export default router;
