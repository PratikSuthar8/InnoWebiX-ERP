import mongoose from 'mongoose';

const purchaseItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true }
});

const purchaseOrderSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  orderNumber: { type: String, unique: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  items: [purchaseItemSchema],
  total: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['DRAFT', 'CONFIRMED', 'SHIPPED', 'RECEIVED', 'CANCELLED'],
    default: 'CONFIRMED'
  },
  notes: { type: String, default: '' }
}, { timestamps: true });

// Generate order number before saving
purchaseOrderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('PurchaseOrder').countDocuments();
    this.orderNumber = `PO-${(count + 1).toString().padStart(6, '0')}`;
  }
  next();
});

export default mongoose.model('PurchaseOrder', purchaseOrderSchema);
