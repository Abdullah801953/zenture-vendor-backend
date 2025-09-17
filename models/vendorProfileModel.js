import mongoose from 'mongoose'

const vendorProfileSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  mobile: { type: String, required: true, trim: true },
  address: { type: String, trim: true, default: '' },
  bio: { type: String, trim: true, default: '' },
  avatar: { type: String, default: '' },
  shopName: { type: String, trim: true, default: '' },
  meta: { type: Object, default: {} },
  isActive: { type: Boolean, default: true }
}, { timestamps: true })

export default mongoose.model('vendorProfile', vendorProfileSchema)
