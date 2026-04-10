import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getCompany, updateCompany } from '../controllers/companyController.js';

const router = express.Router();

router.use(protect);
router.use(authorize('ADMIN'));

router.get('/', getCompany);
router.put('/', updateCompany);

export default router;
