import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { createItem, getItems, getItem, updateItem, deleteItem, adjustStock } from '../controllers/inventoryController.js';

const router = express.Router();

router.use(protect);

router.get('/', getItems);
router.get('/:id', getItem);
router.post('/', authorize('MANAGER', 'ADMIN'), createItem);
router.put('/:id', authorize('MANAGER', 'ADMIN'), updateItem);
router.delete('/:id', authorize('ADMIN'), deleteItem);
router.post('/adjust', authorize('MANAGER', 'ADMIN'), adjustStock);

export default router;
