import Invoice from '../../models/Invoice.js';
import SalesOrder from '../../models/SalesOrder.js';
import Payment from '../../models/Payment.js';
import pdf from 'html-pdf';

export const createInvoiceFromSalesOrder = async (req, res, next) => {
  try {
    const { salesOrderId, dueDate, notes, terms } = req.body;
    const salesOrder = await SalesOrder.findOne({ _id: salesOrderId, tenantId: req.tenantId })
      .populate('items.itemId', 'name sku sellingPrice');
    
    if (!salesOrder) return res.status(404).json({ success: false, message: 'Sales order not found' });
    
    const lines = salesOrder.items.map(item => ({
      itemId: item.itemId._id,
      description: item.itemId.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: item.quantity * item.unitPrice
    }));
    
    const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
    const total = subtotal; // tax/discount later
    
    const invoice = await Invoice.create({
      tenantId: req.tenantId,
      salesOrderId,
      customerName: salesOrder.customerName,
      customerEmail: salesOrder.customerEmail,
      customerPhone: salesOrder.customerPhone,
      dueDate,
      lines,
      subtotal,
      total,
      notes,
      terms,
      status: 'DRAFT'
    });
    
    res.status(201).json({ success: true, data: invoice });
  } catch (error) { next(error); }
};

export const getInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({ tenantId: req.tenantId })
      .populate('salesOrderId', 'orderNumber')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: invoices });
  } catch (error) { next(error); }
};

export const getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('salesOrderId', 'orderNumber')
      .populate('lines.itemId', 'name sku');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, data: invoice });
  } catch (error) { next(error); }
};

export const updateInvoiceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { status },
      { new: true }
    );
    res.json({ success: true, data: invoice });
  } catch (error) { next(error); }
};

export const recordPayment = async (req, res, next) => {
  try {
    const { invoiceId, amount, paymentMethod, reference, notes } = req.body;
    const invoice = await Invoice.findOne({ _id: invoiceId, tenantId: req.tenantId });
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    
    const payment = await Payment.create({
      tenantId: req.tenantId,
      invoiceId,
      amount,
      paymentMethod,
      reference,
      notes
    });
    
    const newPaid = invoice.amountPaid + amount;
    let newStatus = invoice.status;
    if (newPaid >= invoice.total) newStatus = 'PAID';
    else if (newPaid > 0) newStatus = 'PARTIAL';
    
    await Invoice.updateOne({ _id: invoiceId }, { amountPaid: newPaid, status: newStatus });
    
    res.json({ success: true, data: payment });
  } catch (error) { next(error); }
};

export const downloadInvoicePDF = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('lines.itemId', 'name sku');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    
    const company = await import('../../models/Tenant.js').then(m => m.default.findById(req.tenantId));
    
    const itemsHtml = invoice.lines.map((line, idx) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${idx+1}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${line.description}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${line.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${line.unitPrice.toFixed(2)}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${line.total.toFixed(2)}</td>
      </tr>
    `).join('');
    
    const html = `<!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"><title>Invoice ${invoice.invoiceNumber}</title>
    <style>body{font-family:Arial;padding:40px;} .header{background:#4f46e5;color:white;padding:20px;margin-bottom:30px;} table{width:100%;border-collapse:collapse;} th{background:#f3f4f6;padding:10px;text-align:left;} .total-row{font-weight:bold;}</style>
    </head>
    <body>
      <div class="header"><h1>INVOICE</h1><div>${invoice.invoiceNumber}</div><div>Date: ${new Date(invoice.invoiceDate).toLocaleDateString()}</div><div>Due: ${new Date(invoice.dueDate).toLocaleDateString()}</div></div>
      <div><strong>Bill To:</strong><br>${invoice.customerName}<br>${invoice.customerEmail || ''}<br>${invoice.customerPhone || ''}</div>
      <table><thead><tr><th>#</th><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead><tbody>${itemsHtml}</tbody>
      <tfoot><tr><td colspan="4" style="text-align:right;">Subtotal:</td><td>$${invoice.subtotal.toFixed(2)}</td></tr>
      <tr><td colspan="4" style="text-align:right;">Total:</td><td><strong>$${invoice.total.toFixed(2)}</strong></td></tr>
      </tfoot></table>
      <div style="margin-top:40px;">${invoice.terms || 'Payment due within 30 days'}</div>
    </body>
    </html>`;
    
    const options = { format: 'A4', border: '20px' };
    pdf.create(html, options).toBuffer((err, buffer) => {
      if (err) return next(err);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}.pdf`);
      res.send(buffer);
    });
  } catch (error) { next(error); }
};
