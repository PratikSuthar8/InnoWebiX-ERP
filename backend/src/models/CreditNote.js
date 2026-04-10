import mongoose from 'mongoose';

const creditNoteItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  description: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  taxRate: { type: Number, default: 0 },
  total: { type: Number, required: true }
});

const creditNoteSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  creditNoteNumber: { type: String, unique: true },
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', required: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String },
  date: { type: Date, default: Date.now },
  reason: { type: String, required: true },
  lines: [creditNoteItemSchema],
  subtotal: { type: Number, required: true },
  taxTotal: { type: Number, default: 0 },
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ['DRAFT', 'ISSUED', 'APPLIED', 'CANCELLED'],
    default: 'DRAFT'
  },
  notes: { type: String }
}, { timestamps: true });

creditNoteSchema.pre('save', async function(next) {
  if (!this.creditNoteNumber) {
    const count = await mongoose.model('CreditNote').countDocuments();
    this.creditNoteNumber = `CN-${(count + 1).toString().padStart(6, '0')}`;
  }
  next();
});

export default mongoose.model('CreditNote', creditNoteSchema);
