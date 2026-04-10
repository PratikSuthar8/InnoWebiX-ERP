import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { createSale, getSales, getSale, downloadSalesOrderPDF } from '../controllers/salesController.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('MANAGER', 'ADMIN'), createSale);
router.get('/', getSales);
router.get('/:id', getSale);
router.get('/:id/pdf', downloadSalesOrderPDF);

export default router;
