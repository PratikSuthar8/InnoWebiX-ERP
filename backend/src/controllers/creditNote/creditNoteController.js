import CreditNote from '../../models/CreditNote.js';
import Invoice from '../../models/Invoice.js';
import Item from '../../models/Item.js';
import Tenant from '../../models/Tenant.js';
import pdf from 'html-pdf';

export const createCreditNote = async (req, res, next) => {
  try {
    const { invoiceId, reason, lines, notes, restockItems } = req.body;
    const invoice = await Invoice.findOne({ _id: invoiceId, tenantId: req.tenantId });
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });

    const subtotal = lines.reduce((s, l) => s + l.total, 0);
    const total = subtotal; // tax later

    const creditNote = await CreditNote.create({
      tenantId: req.tenantId,
      invoiceId,
      customerName: invoice.customerName,
      customerEmail: invoice.customerEmail,
      reason,
      lines,
      subtotal,
      total,
      notes,
      status: 'ISSUED'
    });

    // Optionally restock items (if goods returned)
    if (restockItems) {
      for (const line of lines) {
        if (line.itemId) {
          await Item.findOneAndUpdate(
            { _id: line.itemId, tenantId: req.tenantId },
            { $inc: { quantity: line.quantity } }
          );
        }
      }
    }

    // Reduce invoice amount? (optional: link credit note to invoice)
    // For now, we just record the credit note separately.

    res.status(201).json({ success: true, data: creditNote });
  } catch (error) {
    next(error);
  }
};

export const getCreditNotes = async (req, res, next) => {
  try {
    const creditNotes = await CreditNote.find({ tenantId: req.tenantId })
      .populate('invoiceId', 'invoiceNumber customerName total')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: creditNotes });
  } catch (error) {
    next(error);
  }
};

export const getCreditNote = async (req, res, next) => {
  try {
    const cn = await CreditNote.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('invoiceId')
      .populate('lines.itemId', 'name sku');
    if (!cn) return res.status(404).json({ success: false, message: 'Credit note not found' });
    res.json({ success: true, data: cn });
  } catch (error) {
    next(error);
  }
};

export const downloadCreditNotePDF = async (req, res, next) => {
  try {
    const cn = await CreditNote.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('invoiceId')
      .populate('lines.itemId', 'name sku');
    if (!cn) return res.status(404).json({ success: false, message: 'Credit note not found' });

    const company = await Tenant.findById(req.tenantId);
    const itemsHtml = cn.lines.map((line, idx) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb;">${idx+1}</td>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb;">${line.description}</td>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:center;">${line.quantity}</td>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">$${line.unitPrice.toFixed(2)}</td>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">$${line.total.toFixed(2)}</td>
      </tr>
    `).join('');

    const html = `<!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"><title>Credit Note ${cn.creditNoteNumber}</title>
    <style>body{font-family:Arial;padding:40px;} .header{background:#10b981;color:white;padding:20px;margin-bottom:30px;} table{width:100%;border-collapse:collapse;} th{background:#f3f4f6;padding:10px;text-align:left;}</style>
    </head>
    <body>
      <div class="header"><h1>CREDIT NOTE</h1><div>${cn.creditNoteNumber}</div><div>Date: ${new Date(cn.date).toLocaleDateString()}</div></div>
      <div><strong>Customer:</strong> ${cn.customerName}<br><strong>Original Invoice:</strong> ${cn.invoiceId?.invoiceNumber}<br><strong>Reason:</strong> ${cn.reason}</div>
      <table><thead><tr><th>#</th><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead><tbody>${itemsHtml}</tbody>
      <tfoot><tr><td colspan="4" style="text-align:right;">Total Credit:</td><td><strong>$${cn.total.toFixed(2)}</strong></td></tr></tfoot></table>
      <div style="margin-top:40px;">${cn.notes || 'Thank you for your business.'}</div>
    </body>
    </html>`;

    const options = { format: 'A4', border: '20px' };
    pdf.create(html, options).toBuffer((err, buffer) => {
      if (err) return next(err);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=${cn.creditNoteNumber}.pdf`);
      res.send(buffer);
    });
  } catch (error) {
    next(error);
  }
};
