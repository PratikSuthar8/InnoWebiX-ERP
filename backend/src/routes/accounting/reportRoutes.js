import express from 'express';
import { protect } from '../../middleware/auth.js';
import { getTrialBalance, getProfitLoss, getBalanceSheet } from '../../controllers/accounting/reportController.js';

const router = express.Router();

router.use(protect);

// Put specific routes BEFORE generic ones
router.get('/balance-sheet', getBalanceSheet);
router.get('/profit-loss', getProfitLoss);
router.get('/trial-balance', getTrialBalance);

export default router;
