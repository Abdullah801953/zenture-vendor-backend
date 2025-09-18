import mongoose from 'mongoose'

const itemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  name: { type: String, required: true },
  qty: { type: Number, default: 1 },
  price: { type: Number, required: true }
}, { _id: false })

const orderSchema = new mongoose.Schema({
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [itemSchema],
  amount: { type: Number, required: true },
  currency: { type: String, default: 'Rs' },
  status: { type: String, enum: ['pending','accepted','rejected','completed'], default: 'pending' },
  paymentStatus: { type: String, enum: ['pending','cash','done'], default: 'pending' },
  orderNo: { type: String, default: '' },
  address: { type: String, default: '' },
  image: { type: String, default: '' },
  completedAt: { type: Date },
  rating: { type: Number, min: 0, max: 5 },
  meta: { type: Object, default: {} }
}, { timestamps: true })

orderSchema.index({ vendorId: 1, createdAt: -1 })
orderSchema.index({ vendorId: 1, completedAt: -1 })

export default mongoose.model('Order', orderSchema)
