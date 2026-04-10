import Item from '../models/Item.js';
import { AppError } from '../middleware/errorHandler.js';

export const createItem = async (req, res, next) => {
  try {
    const item = await Item.create({ ...req.body, tenantId: req.tenantId });
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const getItems = async (req, res, next) => {
  try {
    const items = await Item.find({ tenantId: req.tenantId });
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const getItem = async (req, res, next) => {
  try {
    const item = await Item.findOne({ _id: req.params.id, tenantId: req.tenantId });
    if (!item) return next(new AppError('Item not found', 404));
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const updateItem = async (req, res, next) => {
  try {
    const item = await Item.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      req.body,
      { new: true }
    );
    if (!item) return next(new AppError('Item not found', 404));
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findOneAndDelete({ _id: req.params.id, tenantId: req.tenantId });
    if (!item) return next(new AppError('Item not found', 404));
    res.json({ success: true, message: 'Item deleted' });
  } catch (error) {
    next(error);
  }
};

export const adjustStock = async (req, res, next) => {
  try {
    const { itemId, type, quantity, note } = req.body;
    const change = type === 'IN' ? quantity : -quantity;
    
    const item = await Item.findOneAndUpdate(
      { _id: itemId, tenantId: req.tenantId },
      { $inc: { quantity: change } },
      { new: true }
    );
    if (!item) return next(new AppError('Item not found', 404));
    
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};
