import express from 'express';
import { protect } from '../middleware/auth.js';
import { getDashboardStatsController } from '../controllers/dashboardController.js';

const router = express.Router();

router.get('/', protect, getDashboardStatsController);

export default router;
