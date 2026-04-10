import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { createDeliveryNote, getDeliveries, getDelivery, downloadDeliveryNotePDF } from '../controllers/deliveryController.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('MANAGER', 'ADMIN'), createDeliveryNote);
router.get('/', getDeliveries);
router.get('/:id', getDelivery);
router.get('/:id/pdf', downloadDeliveryNotePDF);

export default router;
