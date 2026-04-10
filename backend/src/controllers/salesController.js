import SalesOrder from '../models/SalesOrder.js';
import Item from '../models/Item.js';
import Tenant from '../models/Tenant.js';
import { generateSalesOrderPDF } from '../services/pdfService.js';

export const createSale = async (req, res, next) => {
  try {
    const { customerName, customerEmail, customerPhone, items } = req.body;
    
    let total = 0;
    for (const item of items) {
      total += item.quantity * item.unitPrice;
    }
    
    const sale = await SalesOrder.create({
      tenantId: req.tenantId,
      customerName,
      customerEmail,
      customerPhone,
      items,
      total,
      status: 'CONFIRMED'
    });
    
    for (const item of items) {
      await Item.findOneAndUpdate(
        { _id: item.itemId, tenantId: req.tenantId },
        { $inc: { quantity: -item.quantity } }
      );
    }
    
    res.status(201).json({ success: true, data: sale });
  } catch (error) {
    next(error);
  }
};

export const getSales = async (req, res, next) => {
  try {
    const sales = await SalesOrder.find({ tenantId: req.tenantId })
      .populate('items.itemId', 'name sku')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: sales });
  } catch (error) {
    next(error);
  }
};

export const getSale = async (req, res, next) => {
  try {
    const sale = await SalesOrder.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('items.itemId', 'name sku');
    if (!sale) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }
    res.json({ success: true, data: sale });
  } catch (error) {
    next(error);
  }
};

export const downloadSalesOrderPDF = async (req, res, next) => {
  try {
    const salesOrder = await SalesOrder.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('items.itemId', 'name sku');
    
    if (!salesOrder) {
      return res.status(404).json({ success: false, message: 'Sales order not found' });
    }
    
    const company = await Tenant.findById(req.tenantId);
    const pdf = await generateSalesOrderPDF(salesOrder, company);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${salesOrder.orderNumber}.pdf`);
    res.send(pdf);
  } catch (error) {
    next(error);
  }
};
