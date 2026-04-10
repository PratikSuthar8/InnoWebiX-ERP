import PurchaseOrder from '../models/PurchaseOrder.js';
import Item from '../models/Item.js';
import Tenant from '../models/Tenant.js';
import { generatePurchaseOrderPDF } from '../services/pdfService.js';

export const createPurchase = async (req, res, next) => {
  try {
    const { supplierId, items } = req.body;
    
    let total = 0;
    for (const item of items) {
      total += item.quantity * item.unitPrice;
    }
    
    const purchase = await PurchaseOrder.create({
      tenantId: req.tenantId,
      supplierId,
      items,
      total,
      status: 'CONFIRMED'
    });
    
    for (const item of items) {
      await Item.findOneAndUpdate(
        { _id: item.itemId, tenantId: req.tenantId },
        { $inc: { quantity: item.quantity } }
      );
    }
    
    res.status(201).json({ success: true, data: purchase });
  } catch (error) {
    next(error);
  }
};

export const getPurchases = async (req, res, next) => {
  try {
    const purchases = await PurchaseOrder.find({ tenantId: req.tenantId })
      .populate('supplierId', 'name email phone address')
      .populate('items.itemId', 'name sku')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: purchases });
  } catch (error) {
    next(error);
  }
};

export const getPurchaseOrder = async (req, res, next) => {
  try {
    const order = await PurchaseOrder.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('supplierId', 'name email phone address')
      .populate('items.itemId', 'name sku');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Purchase order not found' });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

export const downloadPurchaseOrderPDF = async (req, res, next) => {
  try {
    const purchaseOrder = await PurchaseOrder.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('supplierId', 'name contactEmail phone address')
      .populate('items.itemId', 'name sku costPrice');
    
    if (!purchaseOrder) {
      return res.status(404).json({ success: false, message: 'Purchase order not found' });
    }
    
    const company = await Tenant.findById(req.tenantId);
    const pdf = await generatePurchaseOrderPDF(purchaseOrder, company);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=PO-${purchaseOrder.orderNumber}.pdf`);
    res.send(pdf);
  } catch (error) {
    next(error);
  }
};
