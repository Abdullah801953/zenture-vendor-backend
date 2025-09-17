import express from 'express'
import {
  createVendor,
  getProfile,
  updateProfile,
  deleteProfile
} from '../controllers/vendorProfile.controller.js'
import  {vendorsProfileUpload}  from '../utils/multerConfig.js'

const vendorProfileRoute = express.Router()

vendorProfileRoute.post('/create-profile', vendorsProfileUpload.single('avatar'), createVendor)
vendorProfileRoute.get('/get-profilebyId/:id', getProfile)
vendorProfileRoute.put('/update-profilebyId/:id', vendorsProfileUpload.single('avatar'), updateProfile)
vendorProfileRoute.delete('/delete-profilebyId/:id', deleteProfile)

export default vendorProfileRoute
