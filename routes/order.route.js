import express from 'express'
import upload from '../utils/multerMemory.js'
import {
  createOrder,
  listNewOrders,
  getOrder,
  updateOrderStatus,
  orderHistory
} from '../controllers/order.controller.js'

const router = express.Router()

router.post('/create', upload.single('image'), createOrder)
router.get('/new', listNewOrders)
router.get('/history', orderHistory)
router.get('/:id', getOrder)
router.put('/:id/status', updateOrderStatus)

export default router
