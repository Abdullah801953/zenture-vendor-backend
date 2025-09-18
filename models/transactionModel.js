import mongoose from 'mongoose'

const transactionSchema = new mongoose.Schema({
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  amount: { type: Number, default: 0 },
  currency: { type: String, default: 'Rs' },
  type: { type: String, enum: ['credit','debit','refund'], default: 'credit' },
  method: { type: String, default: '' },
  meta: { type: Object, default: {} }
}, { timestamps: true })

transactionSchema.index({ vendorId: 1, createdAt: 1 })

export default mongoose.model('Transaction', transactionSchema)
