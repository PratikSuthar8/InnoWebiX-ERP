import mongoose from 'mongoose';

const materialConsumptionSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  plannedQuantity: { type: Number, required: true },
  actualQuantity: { type: Number, default: 0 },
  unitOfMeasure: { type: String, default: 'EA' }
});

const workOrderSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  workOrderNumber: { type: String, unique: true },
  bomId: { type: mongoose.Schema.Types.ObjectId, ref: 'BOM', required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  productName: { type: String },
  salesOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder' },
  quantity: { type: Number, required: true, min: 1 },
  completedQuantity: { type: Number, default: 0 },
  materials: [materialConsumptionSchema],
  status: {
    type: String,
    enum: ['DRAFT', 'PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
    default: 'DRAFT'
  },
  scheduledStartDate: { type: Date },
  scheduledEndDate: { type: Date },
  actualStartDate: { type: Date },
  actualEndDate: { type: Date },
  notes: { type: String }
}, { timestamps: true });

workOrderSchema.pre('save', async function(next) {
  if (!this.workOrderNumber) {
    const count = await mongoose.model('WorkOrder').countDocuments();
    this.workOrderNumber = `WO-${(count + 1).toString().padStart(6, '0')}`;
  }
  next();
});

export default mongoose.model('WorkOrder', workOrderSchema);
