import express from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { createLead, getLeads, getLead, updateLead, deleteLead, convertToOpportunity } from '../../controllers/crm/leadController.js';

const router = express.Router();

router.use(protect);

router.post('/', createLead);
router.get('/', getLeads);
router.get('/:id', getLead);
router.put('/:id', updateLead);
router.delete('/:id', deleteLead);
router.post('/:id/convert', convertToOpportunity);

export default router;
