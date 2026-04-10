import DeliveryNote from '../models/DeliveryNote.js';
import SalesOrder from '../models/SalesOrder.js';
import Tenant from '../models/Tenant.js';
import pdf from 'html-pdf';

export const createDeliveryNote = async (req, res, next) => {
  try {
    const { salesOrderId, items, vehicleNo, driverName, remarks } = req.body;
    
    const salesOrder = await SalesOrder.findOne({ _id: salesOrderId, tenantId: req.tenantId });
    if (!salesOrder) {
      return res.status(404).json({ success: false, message: 'Sales order not found' });
    }
    
    const delivery = await DeliveryNote.create({
      tenantId: req.tenantId,
      salesOrderId,
      customerName: salesOrder.customerName,
      items,
      vehicleNo,
      driverName,
      remarks,
      status: 'CONFIRMED'
    });
    
    res.status(201).json({ success: true, data: delivery });
  } catch (error) {
    next(error);
  }
};

export const getDeliveries = async (req, res, next) => {
  try {
    const deliveries = await DeliveryNote.find({ tenantId: req.tenantId })
      .populate('salesOrderId', 'orderNumber total')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: deliveries });
  } catch (error) {
    next(error);
  }
};

export const getDelivery = async (req, res, next) => {
  try {
    const delivery = await DeliveryNote.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('salesOrderId')
      .populate('items.itemId', 'name sku');
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery note not found' });
    }
    res.json({ success: true, data: delivery });
  } catch (error) {
    next(error);
  }
};

export const downloadDeliveryNotePDF = async (req, res, next) => {
  try {
    const delivery = await DeliveryNote.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('salesOrderId')
      .populate('items.itemId', 'name sku');
    
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery note not found' });
    }
    
    const company = await Tenant.findById(req.tenantId);
    
    let totalDelivered = 0;
    const itemsHtml = (delivery.items || []).map((item, index) => {
      const product = item.itemId || {};
      totalDelivered += item.deliveredQuantity;
      return `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${index + 1}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${product.name || 'Product'}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${product.sku || 'N/A'}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.deliveredQuantity || 0}</td>
        </tr>
      `;
    }).join('');
    
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${delivery.deliveryNumber}</title>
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
    <h1>DELIVERY NOTE</h1>
    <div>${delivery.deliveryNumber}</div>
    <div>Date: ${new Date(delivery.deliveryDate).toLocaleDateString()}</div>
  </div>
  <div class="info-section">
    <div class="info-box"><h3>FROM</h3><p>${company?.name || 'Your Company'}</p></div>
    <div class="info-box"><h3>TO</h3><p>${delivery.customerName}</p></div>
  </div>
  <div class="info-box" style="margin-bottom: 20px;">
    <h3>SHIPPING DETAILS</h3>
    <p>Vehicle No: ${delivery.vehicleNo || 'N/A'} | Driver: ${delivery.driverName || 'N/A'}</p>
  </div>
  <table>
    <thead><tr><th>#</th><th>Item</th><th>SKU</th><th>Delivered</th></tr></thead>
    <tbody>${itemsHtml}</tbody>
  </table>
  <div class="footer"><p>Received by: ___________________</p><p>Signature: ___________________</p></div>
</body>
</html>`;
    
    const options = { format: 'A4', orientation: 'portrait', border: '20px' };
    pdf.create(html, options).toBuffer((err, buffer) => {
      if (err) {
        console.error('PDF error:', err);
        return res.status(500).json({ success: false, message: 'PDF generation failed' });
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=${delivery.deliveryNumber}.pdf`);
      res.send(buffer);
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    next(error);
  }
};
