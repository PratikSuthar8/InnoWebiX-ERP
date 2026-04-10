import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { createGoodsReceipt, getGoodsReceipts, getGoodsReceipt, downloadGoodsReceiptPDF } from '../controllers/goodsReceiptController.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('MANAGER', 'ADMIN'), createGoodsReceipt);
router.get('/', getGoodsReceipts);
router.get('/:id', getGoodsReceipt);
router.get('/:id/pdf', downloadGoodsReceiptPDF);

export default router;
