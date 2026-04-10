import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true
  },
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true
  },
  description: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: 'Uncategorized'
  },
  quantity: {
    type: Number,
    default: 0,
    min: 0
  },
  costPrice: {
    type: Number,
    default: 0,
    min: 0
  },
  sellingPrice: {
    type: Number,
    default: 0,
    min: 0
  },
  minStock: {
    type: Number,
    default: 0
  },
  maxStock: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Indexes
itemSchema.index({ tenantId: 1, sku: 1 });
itemSchema.index({ tenantId: 1, category: 1 });

export default mongoose.model('Item', itemSchema);
