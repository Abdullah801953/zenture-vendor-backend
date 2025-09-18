import Order from '../models/orderModel.js'
import cloudinary from '../utils/cloudinary.js'
import mongoose from 'mongoose'

const uploadBufferToCloudinary = async (buffer, mimetype, folder = 'orders') => {
  if (!buffer) return null
  const prefix = mimetype ? `data:${mimetype};base64,` : 'data:image/jpeg;base64,'
  const base64 = prefix + buffer.toString('base64')
  const result = await cloudinary.uploader.upload(base64, { folder })
  return result.secure_url || result.url || null
}

export const createOrder = async (req, res) => {
  try {
    const payload = req.body || {}
    let imageUrl = ''
    if (req.file && req.file.buffer) {
      imageUrl = await uploadBufferToCloudinary(req.file.buffer, req.file.mimetype, 'orders')
    } else if (payload.imageBase64) {
      const data = payload.imageBase64.startsWith('data:') ? payload.imageBase64 : `data:image/jpeg;base64,${payload.imageBase64}`
      const result = await cloudinary.uploader.upload(data, { folder: 'orders' })
      imageUrl = result.secure_url || result.url || ''
    } else if (payload.imageUrl) {
      const result = await cloudinary.uploader.upload(payload.imageUrl, { folder: 'orders' })
      imageUrl = result.secure_url || result.url || ''
    } else {
      imageUrl = payload.image || ''
    }
    const order = new Order({
      vendorId: payload.vendorId,
      userId: payload.userId,
      items: Array.isArray(payload.items) ? payload.items : [],
      amount: payload.amount,
      currency: payload.currency || 'Rs',
      status: payload.status || 'pending',
      paymentStatus: payload.paymentStatus || 'pending',
      orderNo: payload.orderNo || '',
      address: payload.address || '',
      image: imageUrl,
      completedAt: payload.completedAt ? new Date(payload.completedAt) : undefined,
      meta: payload.meta || {}
    })
    await order.save()
    return res.status(201).json({ success: true, order })
  } catch (err) {
    return res.status(500).json({ error: 'create failed', message: err.message })
  }
}

export const listNewOrders = async (req, res) => {
  try {
    const { vendorId, limit } = req.query
    if (!vendorId) return res.status(400).json({ error: 'vendorId required' })
    const q = { vendorId: new mongoose.Types.ObjectId(vendorId), status: 'pending' }
    const items = await Order.find(q).sort({ createdAt: 1 }).limit(parseInt(limit||50))
    return res.status(200).json({ success: true, total: items.length, orders: items })
  } catch (err) {
    return res.status(500).json({ error: 'list failed' })
  }
}

export const getOrder = async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' })
    const order = await Order.findById(id)
    if (!order) return res.status(404).json({ error: 'not found' })
    return res.status(200).json({ success: true, order })
  } catch (err) {
    return res.status(500).json({ error: 'fetch failed' })
  }
}

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status, paymentStatus, completedAt } = req.body
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' })
    const order = await Order.findById(id)
    if (!order) return res.status(404).json({ error: 'not found' })
    if (status) {
      order.status = status
      if (status === 'completed') order.completedAt = completedAt ? new Date(completedAt) : new Date()
    }
    if (paymentStatus) order.paymentStatus = paymentStatus
    await order.save()
    return res.status(200).json({ success: true, order })
  } catch (err) {
    return res.status(500).json({ error: 'update failed', message: err.message })
  }
}

export const orderHistory = async (req, res) => {
  try {
    const { vendorId, from, to, status } = req.query
    if (!vendorId) return res.status(400).json({ error: 'vendorId required' })
    const filter = { vendorId: new mongoose.Types.ObjectId(vendorId) }
    if (status) filter.status = status
    if (from || to) {
      filter.createdAt = {}
      if (from) filter.createdAt.$gte = new Date(from)
      if (to) filter.createdAt.$lte = new Date(to)
    }
    const items = await Order.find(filter).sort({ createdAt: -1 })
    return res.status(200).json({ success: true, total: items.length, orders: items })
  } catch (err) {
    return res.status(500).json({ error: 'history failed' })
  }
}
