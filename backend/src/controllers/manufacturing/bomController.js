import BOM from '../../models/BOM.js';

export const createBOM = async (req, res, next) => {
  try {
    const bom = await BOM.create({ ...req.body, tenantId: req.tenantId });
    res.status(201).json({ success: true, data: bom });
  } catch (error) { next(error); }
};

export const getBOMs = async (req, res, next) => {
  try {
    const boms = await BOM.find({ tenantId: req.tenantId })
      .populate('productId', 'name sku')
      .populate('components.itemId', 'name sku');
    res.json({ success: true, data: boms });
  } catch (error) { next(error); }
};

export const getBOM = async (req, res, next) => {
  try {
    const bom = await BOM.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('productId', 'name sku')
      .populate('components.itemId', 'name sku');
    if (!bom) return res.status(404).json({ success: false, message: 'BOM not found' });
    res.json({ success: true, data: bom });
  } catch (error) { next(error); }
};

export const updateBOM = async (req, res, next) => {
  try {
    const bom = await BOM.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      req.body,
      { new: true }
    );
    res.json({ success: true, data: bom });
  } catch (error) { next(error); }
};

export const deleteBOM = async (req, res, next) => {
  try {
    await BOM.findOneAndDelete({ _id: req.params.id, tenantId: req.tenantId });
    res.json({ success: true, message: 'BOM deleted' });
  } catch (error) { next(error); }
};
