import express from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { createBOM, getBOMs, getBOM, updateBOM, deleteBOM } from '../../controllers/manufacturing/bomController.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('MANAGER', 'ADMIN'), createBOM);
router.get('/', getBOMs);
router.get('/:id', getBOM);
router.put('/:id', authorize('MANAGER', 'ADMIN'), updateBOM);
router.delete('/:id', authorize('ADMIN'), deleteBOM);

export default router;
