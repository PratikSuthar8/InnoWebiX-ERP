import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  name: { type: String, required: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String },
  customerPhone: { type: String },
  value: { type: Number, default: 0 },
  probability: { type: Number, default: 0, min: 0, max: 100 },
  stage: {
    type: String,
    enum: ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'],
    default: 'Prospecting'
  },
  expectedCloseDate: { type: Date },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: { type: String, default: '' },
  convertedToSalesOrder: { type: Boolean, default: false },
  salesOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder' }
}, { timestamps: true });

opportunitySchema.index({ tenantId: 1, stage: 1 });
opportunitySchema.index({ tenantId: 1, assignedTo: 1 });

export default mongoose.model('Opportunity', opportunitySchema);
