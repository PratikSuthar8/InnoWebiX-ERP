import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  code: { type: String, required: true },
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'],
    required: true
  },
  normalBalance: { type: String, enum: ['DEBIT', 'CREDIT'], required: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  isActive: { type: Boolean, default: true },
  description: { type: String }
}, { timestamps: true });

// Compound index for unique code per tenant
accountSchema.index({ tenantId: 1, code: 1 }, { unique: true });

export default mongoose.model('Account', accountSchema);
