import express from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { createJournalEntry, getJournalEntries, postJournalEntry } from '../../controllers/accounting/journalController.js';

const router = express.Router();

router.use(protect);
router.use(authorize('ADMIN'));

router.post('/', createJournalEntry);
router.get('/', getJournalEntries);
router.post('/:id/post', postJournalEntry);

export default router;
