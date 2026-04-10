import mongoose from 'mongoose';

const bomComponentSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  quantity: { type: Number, required: true, min: 0.01 },
  unitOfMeasure: { type: String, default: 'EA' },
  scrapPercentage: { type: Number, default: 0, min: 0, max: 100 },
  notes: { type: String }
});

const bomSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  name: { type: String, required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  components: [bomComponentSchema],
  quantity: { type: Number, default: 1, min: 0.01 },
  version: { type: String, default: '1.0' },
  isActive: { type: Boolean, default: true },
  notes: { type: String }
}, { timestamps: true });

export default mongoose.model('BOM', bomSchema);
