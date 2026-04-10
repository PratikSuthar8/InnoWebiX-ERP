import express from 'express';
import { protect } from '../middleware/auth.js';
import { getDashboardStats } from '../controllers/dashboardController.js';

const router = express.Router();

router.get('/', protect, getDashboardStats);

export default router;
