import express from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import {
  createInvoiceFromSalesOrder,
  getInvoices,
  getInvoice,
  updateInvoiceStatus,
  recordPayment,
  downloadInvoicePDF
} from '../../controllers/invoicing/invoiceController.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('MANAGER', 'ADMIN'), createInvoiceFromSalesOrder);
router.get('/', getInvoices);
router.get('/:id', getInvoice);
router.put('/:id/status', authorize('MANAGER', 'ADMIN'), updateInvoiceStatus);
router.post('/payment', authorize('MANAGER', 'ADMIN'), recordPayment);
router.get('/:id/pdf', downloadInvoicePDF);

export default router;
