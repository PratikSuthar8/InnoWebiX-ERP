import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  opportunityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
  type: {
    type: String,
    enum: ['Call', 'Email', 'Meeting', 'Task', 'Note'],
    required: true
  },
  subject: { type: String, required: true },
  description: { type: String, default: '' },
  dueDate: { type: Date },
  completedAt: { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

activitySchema.index({ tenantId: 1, leadId: 1 });
activitySchema.index({ tenantId: 1, opportunityId: 1 });

export default mongoose.model('Activity', activitySchema);
