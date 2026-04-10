import express from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { createEmployee, getEmployees, getEmployee, updateEmployee, deleteEmployee } from '../../controllers/hr/employeeController.js';

const router = express.Router();

router.use(protect);
router.use(authorize('ADMIN', 'MANAGER'));

router.post('/', createEmployee);
router.get('/', getEmployees);
router.get('/:id', getEmployee);
router.put('/:id', updateEmployee);
router.delete('/:id', deleteEmployee);

export default router;
