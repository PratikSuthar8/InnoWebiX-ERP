import GoodsReceipt from '../models/GoodsReceipt.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import Item from '../models/Item.js';
import Tenant from '../models/Tenant.js';
import pdf from 'html-pdf';

export const createGoodsReceipt = async (req, res, next) => {
  try {
    const { purchaseOrderId, items, invoiceNo, vehicleNo, driverName, warehouseLocation, notes } = req.body;
    
    const purchaseOrder = await PurchaseOrder.findOne({ _id: purchaseOrderId, tenantId: req.tenantId });
    if (!purchaseOrder) {
      return res.status(404).json({ success: false, message: 'Purchase order not found' });
    }
    
    const receipt = await GoodsReceipt.create({
      tenantId: req.tenantId,
      purchaseOrderId,
      supplierName: purchaseOrder.supplierId?.name || 'Unknown',
      items,
      invoiceNo,
      vehicleNo,
      driverName,
      warehouseLocation,
      notes,
      status: 'RECEIVED'
    });
    
    for (const item of items) {
      await Item.findOneAndUpdate(
        { _id: item.itemId, tenantId: req.tenantId },
        { $inc: { quantity: item.receivedQuantity } }
      );
    }
    
    res.status(201).json({ success: true, data: receipt });
  } catch (error) {
    next(error);
  }
};

export const getGoodsReceipts = async (req, res, next) => {
  try {
    const receipts = await GoodsReceipt.find({ tenantId: req.tenantId })
      .populate('purchaseOrderId', 'orderNumber total')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: receipts });
  } catch (error) {
    next(error);
  }
};

export const getGoodsReceipt = async (req, res, next) => {
  try {
    const receipt = await GoodsReceipt.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('purchaseOrderId')
      .populate('items.itemId', 'name sku');
    if (!receipt) {
      return res.status(404).json({ success: false, message: 'Goods receipt not found' });
    }
    res.json({ success: true, data: receipt });
  } catch (error) {
    next(error);
  }
};

export const downloadGoodsReceiptPDF = async (req, res, next) => {
  try {
    const receipt = await GoodsReceipt.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('purchaseOrderId')
      .populate('items.itemId', 'name sku');
    
    if (!receipt) {
      return res.status(404).json({ success: false, message: 'Goods receipt not found' });
    }
    
    const company = await Tenant.findById(req.tenantId);
    const supplier = receipt.purchaseOrderId?.supplierId || {};
    
    let totalReceived = 0;
    const itemsHtml = (receipt.items || []).map((item, index) => {
      const product = item.itemId || {};
      totalReceived += item.receivedQuantity;
      return `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${index + 1}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${product.name || 'Product'}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${product.sku || 'N/A'}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.orderedQuantity || 0}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.receivedQuantity || 0}</td>
        </tr>
      `;
    }).join('');
    
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${receipt.receiptNumber}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; padding: 40px; font-size: 12px; }
    .header { background: #10b981; color: white; padding: 30px; margin-bottom: 30px; border-radius: 8px; }
    .info-section { display: flex; gap: 30px; margin-bottom: 30px; }
    .info-box { flex: 1; border: 1px solid #e5e7eb; padding: 15px; border-radius: 8px; }
    .info-box h3 { color: #10b981; margin-bottom: 10px; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th { background: #f3f4f6; padding: 10px; text-align: left; }
    td { padding: 8px; border-bottom: 1px solid #e5e7eb; }
    .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #999; }
  </style>
</head>
<body>
  <div class="header">
    <h1>GOODS RECEIPT NOTE</h1>
    <div>${receipt.receiptNumber}</div>
    <div>Date: ${new Date(receipt.receiptDate).toLocaleDateString()}</div>
  </div>
  <div class="info-section">
    <div class="info-box">
      <h3>FROM</h3>
      <p>${company?.name || 'Your Company'}</p>
      <p>${company?.address || ''}</p>
    </div>
    <div class="info-box">
      <h3>SUPPLIER</h3>
      <p>${receipt.supplierName}</p>
      <p>Invoice No: ${receipt.invoiceNo || 'N/A'}</p>
    </div>
  </div>
  <div class="info-box" style="margin-bottom: 20px;">
    <h3>SHIPPING DETAILS</h3>
    <p>Vehicle No: ${receipt.vehicleNo || 'N/A'} | Driver: ${receipt.driverName || 'N/A'}</p>
    <p>Warehouse: ${receipt.warehouseLocation || 'Main Warehouse'}</p>
  </div>
  <table>
    <thead><tr><th>#</th><th>Item</th><th>SKU</th><th>Ordered</th><th>Received</th></tr></thead>
    <tbody>${itemsHtml}</tbody>
  </table>
  <div class="footer">
    <p>Total Items Received: ${totalReceived}</p>
    <p>Received by: ___________________</p>
  </div>
</body>
</html>`;
    
    const options = { format: 'A4', orientation: 'portrait', border: '20px' };
    pdf.create(html, options).toBuffer((err, buffer) => {
      if (err) {
        console.error('PDF error:', err);
        return res.status(500).json({ success: false, message: 'PDF generation failed' });
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=${receipt.receiptNumber}.pdf`);
      res.send(buffer);
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    next(error);
  }
};
