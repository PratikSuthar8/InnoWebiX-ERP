import mongoose from 'mongoose';

const leaveTypeSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  name: { type: String, required: true },
  code: { type: String, required: true },
  defaultDays: { type: Number, default: 0 },
  isPaid: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('LeaveType', leaveTypeSchema);
