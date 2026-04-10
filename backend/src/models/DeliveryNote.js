import mongoose from 'mongoose';

const deliveryItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  orderedQuantity: { type: Number, required: true },
  deliveredQuantity: { type: Number, required: true },
  pendingQuantity: { type: Number, default: 0 },
  batchNo: { type: String },
  expiryDate: { type: Date }
});

const deliveryNoteSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  deliveryNumber: { type: String, unique: true },
  salesOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', required: true },
  customerName: { type: String, required: true },
  deliveryDate: { type: Date, default: Date.now },
  items: [deliveryItemSchema],
  vehicleNo: { type: String },
  driverName: { type: String },
  remarks: { type: String },
  status: {
    type: String,
    enum: ['DRAFT', 'CONFIRMED', 'DELIVERED', 'CANCELLED'],
    default: 'DRAFT'
  },
  receivedBy: { type: String },
  signature: { type: String } // Base64 or URL
}, { timestamps: true });

// Generate delivery number before saving
deliveryNoteSchema.pre('save', async function(next) {
  if (!this.deliveryNumber) {
    const count = await mongoose.model('DeliveryNote').countDocuments();
    this.deliveryNumber = `DN-${(count + 1).toString().padStart(6, '0')}`;
  }
  next();
});

export default mongoose.model('DeliveryNote', deliveryNoteSchema);
