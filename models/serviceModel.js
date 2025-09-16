import mongoose from 'mongoose'

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  quantity: { type: Number, default: 0, min: 0 },
  price: { type: Number, default: 0, min: 0 },
  description: { type: String, trim: true, default: '' },
  image: { type: String, default: '' },
  images: [{ type: String }],
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  meta: { type: Object, default: {} }
}, { timestamps: true })

export default mongoose.model('Service', serviceSchema)
