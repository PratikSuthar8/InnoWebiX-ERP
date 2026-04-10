import pdf from 'html-pdf';

export const generatePurchaseOrderPDF = async (purchaseOrder, company) => {
  return new Promise((resolve, reject) => {
    const supplier = purchaseOrder.supplierId || {};
    const items = purchaseOrder.items || [];
    let total = 0;
    
    const itemsHtml = items.map((item, index) => {
      const product = item.itemId || {};
      const itemTotal = item.quantity * item.unitPrice;
      total += itemTotal;
      return `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">${index + 1}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">${product.name || 'Product'}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">${product.sku || 'N/A'}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${item.unitPrice.toFixed(2)}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${itemTotal.toFixed(2)}</td>
        </tr>
      `;
    }).join('');
    
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Purchase Order ${purchaseOrder.orderNumber}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; padding: 40px; font-size: 12px; }
    .header { background: #4f46e5; color: white; padding: 30px; margin-bottom: 30px; border-radius: 8px; }
    .info-section { display: flex; gap: 30px; margin-bottom: 30px; }
    .info-box { flex: 1; border: 1px solid #e5e7eb; padding: 15px; border-radius: 8px; }
    .info-box h3 { color: #4f46e5; margin-bottom: 10px; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th { background: #f3f4f6; padding: 12px; text-align: left; }
    td { padding: 10px; border-bottom: 1px solid #e5e7eb; }
    .total-row { text-align: right; font-weight: bold; margin-top: 20px; }
    .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #999; border-top: 1px solid #e5e7eb; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>PURCHASE ORDER</h1>
    <div>PO: ${purchaseOrder.orderNumber || 'PO-000001'}</div>
    <div>Date: ${new Date(purchaseOrder.createdAt).toLocaleDateString()}</div>
  </div>
  <div class="info-section">
    <div class="info-box">
      <h3>FROM</h3>
      <p><strong>${company?.name || 'Your Company'}</strong></p>
      <p>${company?.address || 'Business Address'}</p>
      <p>Email: ${company?.email || 'info@company.com'}</p>
      <p>Phone: ${company?.phone || '+1 234 567 8900'}</p>
    </div>
    <div class="info-box">
      <h3>TO</h3>
      <p><strong>${supplier.name || 'Supplier Name'}</strong></p>
      <p>${supplier.address || 'Supplier Address'}</p>
      <p>Email: ${supplier.contactEmail || 'sales@supplier.com'}</p>
      <p>Phone: ${supplier.phone || '+1 234 567 8900'}</p>
    </div>
  </div>
  <table>
    <thead><tr><th>#</th><th>Item</th><th>SKU</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
    <tbody>${itemsHtml}</tbody>
  </table>
  <div class="total-row">TOTAL: $${total.toFixed(2)}</div>
  <div class="footer"><p>Thank you for your business!</p></div>
</body>
</html>`;
    
    const options = { format: 'A4', orientation: 'portrait', border: '20px' };
    pdf.create(html, options).toBuffer((err, buffer) => err ? reject(err) : resolve(buffer));
  });
};

export const generateSalesOrderPDF = generatePurchaseOrderPDF;
export const generateDeliveryNotePDF = generatePurchaseOrderPDF;
export const generateGoodsReceiptPDF = generatePurchaseOrderPDF;
