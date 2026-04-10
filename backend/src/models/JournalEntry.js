import mongoose from 'mongoose';

const journalLineSchema = new mongoose.Schema({
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  debit: { type: Number, default: 0 },
  credit: { type: Number, default: 0 },
  description: { type: String }
});

const journalEntrySchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  entryNumber: { type: String, unique: true },
  date: { type: Date, default: Date.now },
  reference: { type: String }, // Sales Order #, Purchase Order #, etc.
  referenceType: { type: String }, // SALE, PURCHASE, etc.
  description: { type: String, required: true },
  lines: [journalLineSchema],
  status: {
    type: String,
    enum: ['DRAFT', 'POSTED', 'CANCELLED'],
    default: 'DRAFT'
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  postedAt: { type: Date }
}, { timestamps: true });

// Generate entry number
journalEntrySchema.pre('save', async function(next) {
  if (!this.entryNumber) {
    const count = await mongoose.model('JournalEntry').countDocuments();
    const year = new Date().getFullYear();
    this.entryNumber = `JE-${year}-${(count + 1).toString().padStart(6, '0')}`;
  }
  next();
});

export default mongoose.model('JournalEntry', journalEntrySchema);
