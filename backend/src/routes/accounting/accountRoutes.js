import express from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { getAccounts, createAccount, updateAccount, deleteAccount, initializeAccounts } from '../../controllers/accounting/accountController.js';

const router = express.Router();

router.use(protect);
router.use(authorize('ADMIN'));

router.get('/init', initializeAccounts);
router.get('/', getAccounts);
router.post('/', createAccount);
router.put('/:id', updateAccount);
router.delete('/:id', deleteAccount);

export default router;
