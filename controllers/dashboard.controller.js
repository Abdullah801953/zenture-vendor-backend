import mongoose from 'mongoose'
import Order from '../models/orderModel.js'
import Transaction from '../models/transactionModel.js'
import Review from '../models/reviewModel.js'

let redisClient = null
if (process.env.REDIS_URL) {
  redisClient = redis.createClient({ url: process.env.REDIS_URL })
  redisClient.connect().catch(()=>{})
}

const cacheGet = async (key) => {
  if (!redisClient) return null
  try { const v = await redisClient.get(key); return v ? JSON.parse(v) : null } catch (e) { return null }
}

const cacheSet = async (key, val, ttl = 60) => {
  if (!redisClient) return
  try { await redisClient.set(key, JSON.stringify(val), { EX: ttl }) } catch (e) {}
}

const parsePeriod = (period) => {
  const now = new Date()
  if (!period || period === '7d') {
    const end = new Date(now)
    const start = new Date(now); start.setDate(start.getDate() - 7)
    const prevStart = new Date(start); prevStart.setDate(prevStart.getDate() - 7)
    const prevEnd = new Date(start)
    return { start, end, prevStart, prevEnd }
  }
  if (period === '30d') {
    const end = new Date(now)
    const start = new Date(now); start.setDate(start.getDate() - 30)
    const prevStart = new Date(start); prevStart.setDate(prevStart.getDate() - 30)
    const prevEnd = new Date(start)
    return { start, end, prevStart, prevEnd }
  }
  const ms = parseInt(period,10)
  if (!isNaN(ms)) {
    const end = new Date(now)
    const start = new Date(now - ms)
    const prevStart = new Date(start - (end - start))
    const prevEnd = new Date(start)
    return { start, end, prevStart, prevEnd }
  }
  const end = new Date(now)
  const start = new Date(now); start.setDate(start.getDate() - 7)
  const prevStart = new Date(start); prevStart.setDate(prevStart.getDate() - 7)
  const prevEnd = new Date(start)
  return { start, end, prevStart, prevEnd }
}

const safePct = (cur, prev) => {
  if (prev === 0) return cur === 0 ? 0 : 100
  return Math.round(((cur - prev) / Math.abs(prev)) * 100)
}

export const getSummary = async (req, res) => {
  try {
    const vendorId = req.query.vendorId
    if (!vendorId) return res.status(400).json({ error: 'vendorId required' })
    const period = req.query.period || '7d'
    const cacheKey = `dashboard:summary:${vendorId}:${period}`
    const cached = await cacheGet(cacheKey)
    if (cached) return res.status(200).json(cached)
    const { start, end, prevStart, prevEnd } = parsePeriod(period)
    const matchCur = { vendorId: new mongoose.Types.ObjectId(vendorId), status: 'completed', completedAt: { $gte: start, $lt: end } }
    const matchPrev = { vendorId: new mongoose.Types.ObjectId(vendorId), status: 'completed', completedAt: { $gte: prevStart, $lt: prevEnd } }
    const curAgg = await Order.aggregate([
      { $match: matchCur },
      { $group: { _id: null, orders: { $sum: 1 }, earnings: { $sum: '$amount' } } }
    ])
    const prevAgg = await Order.aggregate([
      { $match: matchPrev },
      { $group: { _id: null, orders: { $sum: 1 }, earnings: { $sum: '$amount' } } }
    ])
    const curOrders = curAgg[0] ? curAgg[0].orders : 0
    const curEarnings = curAgg[0] ? curAgg[0].earnings : 0
    const prevOrders = prevAgg[0] ? prevAgg[0].orders : 0
    const prevEarnings = prevAgg[0] ? prevAgg[0].earnings : 0
    const ratingAgg = await Review.aggregate([
      { $match: { vendorId: new mongoose.Types.ObjectId(vendorId), createdAt: { $gte: start, $lt: end } } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ])
    const ratingCur = ratingAgg[0] ? Math.round(ratingAgg[0].avgRating * 10) / 10 : 0
    const ratingPrevAgg = await Review.aggregate([
      { $match: { vendorId: new mongoose.Types.ObjectId(vendorId), createdAt: { $gte: prevStart, $lt: prevEnd } } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ])
    const ratingPrev = ratingPrevAgg[0] ? Math.round(ratingPrevAgg[0].avgRating * 10) / 10 : 0
    const data = {
      success: true,
      summary: {
        orders: curOrders,
        ordersChangePct: safePct(curOrders, prevOrders),
        earnings: Math.round(curEarnings * 100) / 100,
        earningsChangePct: safePct(curEarnings, prevEarnings),
        rating: ratingCur,
        ratingChangePct: safePct(ratingCur, ratingPrev)
      },
      generatedAt: new Date()
    }
    await cacheSet(cacheKey, data, 60)
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'failed' })
  }
}

export const getAnalytics = async (req, res) => {
  try {
    const vendorId = req.query.vendorId
    if (!vendorId) return res.status(400).json({ error: 'vendorId required' })
    const metric = req.query.metric || 'orders'
    const period = req.query.period || '7d'
    const cacheKey = `dashboard:analytics:${vendorId}:${metric}:${period}`
    const cached = await cacheGet(cacheKey)
    if (cached) return res.status(200).json(cached)
    const { start } = parsePeriod(period)
    const days = Math.ceil((new Date() - start) / (1000*60*60*24))
    const pipeline = [
      { $match: { vendorId: new mongoose.Types.ObjectId(vendorId), status: 'completed', completedAt: { $gte: start } } },
      { $project: { day: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } }, amount: '$amount' } },
      { $group: { _id: '$day', orders: { $sum: 1 }, earnings: { $sum: '$amount' } } },
      { $sort: { _id: 1 } }
    ]
    const agg = await Order.aggregate(pipeline)
    const map = {}
    agg.forEach(r => { map[r._id] = r })
    const list = []
    for (let i = 0; i < days; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i)
      const key = d.toISOString().slice(0,10)
      const entry = map[key] || { orders: 0, earnings: 0 }
      list.push({ date: key, orders: entry.orders, earnings: Math.round(entry.earnings*100)/100 })
    }
    const result = { success: true, metric, period, data: list, generatedAt: new Date() }
    await cacheSet(cacheKey, result, 60)
    return res.status(200).json(result)
  } catch (err) {
    return res.status(500).json({ error: 'failed' })
  }
}
