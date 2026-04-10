import Supplier from '../models/Supplier.js';
import { AppError } from '../middleware/errorHandler.js';

export const createSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.create({ ...req.body, tenantId: req.tenantId });
    res.status(201).json({ success: true, data: supplier });
  } catch (error) {
    next(error);
  }
};

export const getSuppliers = async (req, res, next) => {
  try {
    const suppliers = await Supplier.find({ tenantId: req.tenantId });
    res.json({ success: true, data: suppliers });
  } catch (error) {
    next(error);
  }
};

export const getSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findOne({ _id: req.params.id, tenantId: req.tenantId });
    if (!supplier) return next(new AppError('Supplier not found', 404));
    res.json({ success: true, data: supplier });
  } catch (error) {
    next(error);
  }
};

export const updateSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      req.body,
      { new: true }
    );
    if (!supplier) return next(new AppError('Supplier not found', 404));
    res.json({ success: true, data: supplier });
  } catch (error) {
    next(error);
  }
};

export const deleteSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findOneAndDelete({ _id: req.params.id, tenantId: req.tenantId });
    if (!supplier) return next(new AppError('Supplier not found', 404));
    res.json({ success: true, message: 'Supplier deleted' });
  } catch (error) {
    next(error);
  }
};
