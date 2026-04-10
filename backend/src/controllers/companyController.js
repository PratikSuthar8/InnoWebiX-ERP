import Tenant from '../models/Tenant.js';
import { AppError } from '../middleware/errorHandler.js';

export const getCompany = async (req, res, next) => {
  try {
    const company = await Tenant.findById(req.tenantId);
    if (!company) return next(new AppError('Company not found', 404));
    res.json({ success: true, data: company });
  } catch (error) {
    next(error);
  }
};

export const updateCompany = async (req, res, next) => {
  try {
    const company = await Tenant.findByIdAndUpdate(
      req.tenantId,
      req.body,
      { new: true }
    );
    res.json({ success: true, data: company });
  } catch (error) {
    next(error);
  }
};
