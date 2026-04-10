import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { createPurchase, getPurchases, getPurchaseOrder, downloadPurchaseOrderPDF } from '../controllers/purchaseController.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('MANAGER', 'ADMIN'), createPurchase);
router.get('/', getPurchases);
router.get('/:id', getPurchaseOrder);
router.get('/:id/pdf', downloadPurchaseOrderPDF);

export default router;
