import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: [true, 'Tenant ID is required']
  },
  name: {
    type: String,
    default: ''
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required']
  },
  roles: {
    type: [String],
    enum: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
    default: ['EMPLOYEE']
  },
  isActive: { type: Boolean, default: true },
  mustChangePassword: { type: Boolean, default: false },
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  lastLogin: Date
}, { timestamps: true });

// Indexes for performance
userSchema.index({ tenantId: 1, email: 1 });
userSchema.index({ tenantId: 1, roles: 1 });

export default mongoose.model('User', userSchema);
