import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rating: { type: Number, min: 0, max: 5, required: true },
  title: { type: String, default: '' },
  comment: { type: String, default: '' },
  createdAtClient: { type: Date }
}, { timestamps: true })

reviewSchema.index({ vendorId: 1, createdAt: 1 })

export default mongoose.model('Review', reviewSchema)
