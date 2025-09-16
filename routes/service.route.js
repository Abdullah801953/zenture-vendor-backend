import express from 'express'
import {
  createService,
  listServices,
  getService,
  updateService,
  deleteService
} from '../controllers/service.controller.js'
import { serviceUpload } from '../utils/multerConfig.js'

const router = express.Router()

router.post('/create', serviceUpload.fields([{ name: 'images', maxCount: 5 }, { name: 'image', maxCount: 1 }]), createService)
router.get('/list', listServices)
router.get('/:id', getService)
router.put('/:id', serviceUpload.fields([{ name: 'images', maxCount: 5 }, { name: 'image', maxCount: 1 }]), updateService)
router.delete('/:id', deleteService)

export default router
