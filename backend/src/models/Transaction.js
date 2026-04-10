import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true
  },
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: true
  },
  type: {
    type: String,
    enum: ['IN', 'OUT'],
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  reference: {
    type: String,
    enum: ['PURCHASE_ORDER', 'SALES_ORDER', 'ADJUSTMENT'],
    default: 'ADJUSTMENT'
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId
  },
  note: {
    type: String,
    default: ''
  },
  previousQuantity: {
    type: Number
  },
  newQuantity: {
    type: Number
  }
}, { timestamps: true });

transactionSchema.index({ tenantId: 1, itemId: 1 });
transactionSchema.index({ tenantId: 1, createdAt: -1 });

export default mongoose.model('Transaction', transactionSchema);
