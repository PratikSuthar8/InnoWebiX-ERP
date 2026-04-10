import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  email: {
    type: String,
    lowercase: true,
    trim: true
  },
  phone: String,
  address: String,
  taxId: String,
  settings: {
    currency: { type: String, default: 'USD' },
    dateFormat: { type: String, default: 'MM/DD/YYYY' },
    timezone: { type: String, default: 'UTC' }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Tenant', tenantSchema);
