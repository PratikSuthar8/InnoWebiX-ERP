import express from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { createOpportunity, getOpportunities, getOpportunity, updateOpportunity, deleteOpportunity, convertToSalesOrder } from '../../controllers/crm/opportunityController.js';

const router = express.Router();

router.use(protect);

router.post('/', createOpportunity);
router.get('/', getOpportunities);
router.get('/:id', getOpportunity);
router.put('/:id', updateOpportunity);
router.delete('/:id', deleteOpportunity);
router.post('/:id/convert-to-order', convertToSalesOrder);

export default router;
