import mongoose from 'mongoose';

const receiptItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  orderedQuantity: { type: Number, required: true },
  receivedQuantity: { type: Number, required: true },
  pendingQuantity: { type: Number, default: 0 },
  acceptedQuantity: { type: Number, default: 0 },
  rejectedQuantity: { type: Number, default: 0 },
  batchNo: { type: String },
  expiryDate: { type: Date },
  notes: { type: String }
});

const goodsReceiptSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  receiptNumber: { type: String, unique: true },
  purchaseOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseOrder', required: true },
  supplierName: { type: String, required: true },
  receiptDate: { type: Date, default: Date.now },
  items: [receiptItemSchema],
  invoiceNo: { type: String },
  vehicleNo: { type: String },
  driverName: { type: String },
  warehouseLocation: { type: String },
  status: {
    type: String,
    enum: ['DRAFT', 'RECEIVED', 'PARTIAL', 'COMPLETED', 'CANCELLED'],
    default: 'DRAFT'
  },
  receivedBy: { type: String },
  notes: { type: String }
}, { timestamps: true });

// Generate receipt number before saving
goodsReceiptSchema.pre('save', async function(next) {
  if (!this.receiptNumber) {
    const count = await mongoose.model('GoodsReceipt').countDocuments();
    this.receiptNumber = `GRN-${(count + 1).toString().padStart(6, '0')}`;
  }
  next();
});

export default mongoose.model('GoodsReceipt', goodsReceiptSchema);
