import mongoose from 'mongoose';

const salesItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true }
});

const salesOrderSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  orderNumber: { type: String, unique: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String },
  customerPhone: { type: String },
  items: [salesItemSchema],
  total: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['DRAFT', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
    default: 'CONFIRMED'
  },
  notes: { type: String, default: '' }
}, { timestamps: true });

// Generate order number before saving
salesOrderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('SalesOrder').countDocuments();
    this.orderNumber = `SO-${(count + 1).toString().padStart(6, '0')}`;
  }
  next();
});

export default mongoose.model('SalesOrder', salesOrderSchema);
