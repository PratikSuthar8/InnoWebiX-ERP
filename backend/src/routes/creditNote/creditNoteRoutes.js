import express from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { createCreditNote, getCreditNotes, getCreditNote, downloadCreditNotePDF } from '../../controllers/creditNote/creditNoteController.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('MANAGER', 'ADMIN'), createCreditNote);
router.get('/', getCreditNotes);
router.get('/:id', getCreditNote);
router.get('/:id/pdf', downloadCreditNotePDF);

export default router;
