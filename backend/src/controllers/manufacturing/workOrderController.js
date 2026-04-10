import WorkOrder from '../../models/WorkOrder.js';
import BOM from '../../models/BOM.js';
import Item from '../../models/Item.js';

export const createWorkOrder = async (req, res, next) => {
  try {
    const { bomId, quantity, scheduledStartDate, scheduledEndDate, notes, salesOrderId } = req.body;
    const bom = await BOM.findOne({ _id: bomId, tenantId: req.tenantId }).populate('components.itemId');
    if (!bom) return res.status(404).json({ success: false, message: 'BOM not found' });
    
    const materials = bom.components.map(comp => ({
      itemId: comp.itemId._id,
      plannedQuantity: comp.quantity * quantity,
      actualQuantity: 0,
      unitOfMeasure: comp.unitOfMeasure || 'EA'
    }));
    
    const workOrder = await WorkOrder.create({
      tenantId: req.tenantId,
      bomId,
      productId: bom.productId,
      productName: bom.productId?.name,
      salesOrderId,
      quantity,
      materials,
      scheduledStartDate,
      scheduledEndDate,
      notes,
      status: 'PLANNED'
    });
    
    res.status(201).json({ success: true, data: workOrder });
  } catch (error) { next(error); }
};

export const getWorkOrders = async (req, res, next) => {
  try {
    const orders = await WorkOrder.find({ tenantId: req.tenantId })
      .populate('productId', 'name sku')
      .populate('bomId', 'name version')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) { next(error); }
};

export const getWorkOrder = async (req, res, next) => {
  try {
    const order = await WorkOrder.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('productId', 'name sku')
      .populate('bomId', 'name version')
      .populate('materials.itemId', 'name sku');
    if (!order) return res.status(404).json({ success: false, message: 'Work order not found' });
    res.json({ success: true, data: order });
  } catch (error) { next(error); }
};

export const startProduction = async (req, res, next) => {
  try {
    const order = await WorkOrder.findOne({ _id: req.params.id, tenantId: req.tenantId });
    if (!order) return res.status(404).json({ success: false, message: 'Work order not found' });
    
    for (const material of order.materials) {
      const item = await Item.findOne({ _id: material.itemId, tenantId: req.tenantId });
      if ((item.quantity || 0) < material.plannedQuantity) {
        return res.status(400).json({ 
          success: false, 
          message: `Insufficient stock for ${item?.name || 'material'}. Required: ${material.plannedQuantity}, Available: ${item?.quantity || 0}`
        });
      }
    }
    
    order.status = 'IN_PROGRESS';
    order.actualStartDate = new Date();
    await order.save();
    
    res.json({ success: true, data: order });
  } catch (error) { next(error); }
};

export const completeProduction = async (req, res, next) => {
  try {
    const { completedQuantity } = req.body;
    const order = await WorkOrder.findOne({ _id: req.params.id, tenantId: req.tenantId });
    if (!order) return res.status(404).json({ success: false, message: 'Work order not found' });
    
    for (const material of order.materials) {
      const consumption = (material.plannedQuantity / order.quantity) * completedQuantity;
      await Item.findOneAndUpdate(
        { _id: material.itemId, tenantId: req.tenantId },
        { $inc: { quantity: -consumption } }
      );
      material.actualQuantity = consumption;
    }
    
    await Item.findOneAndUpdate(
      { _id: order.productId, tenantId: req.tenantId },
      { $inc: { quantity: completedQuantity } }
    );
    
    order.completedQuantity = completedQuantity;
    order.status = completedQuantity >= order.quantity ? 'COMPLETED' : 'IN_PROGRESS';
    if (order.status === 'COMPLETED') order.actualEndDate = new Date();
    await order.save();
    
    res.json({ success: true, data: order });
  } catch (error) { next(error); }
};

export const cancelWorkOrder = async (req, res, next) => {
  try {
    const order = await WorkOrder.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { status: 'CANCELLED' },
      { new: true }
    );
    res.json({ success: true, data: order });
  } catch (error) { next(error); }
};
