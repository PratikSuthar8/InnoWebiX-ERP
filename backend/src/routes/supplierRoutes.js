import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { createSupplier, getSuppliers, getSupplier, updateSupplier, deleteSupplier } from '../controllers/supplierController.js';

const router = express.Router();

router.use(protect);

router.get('/', getSuppliers);
router.get('/:id', getSupplier);
router.post('/', authorize('MANAGER', 'ADMIN'), createSupplier);
router.put('/:id', authorize('MANAGER', 'ADMIN'), updateSupplier);
router.delete('/:id', authorize('ADMIN'), deleteSupplier);

export default router;
