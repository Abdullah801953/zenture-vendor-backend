import Vendor from '../models/vendorProfileModel.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const asUrl = (p, req) => {
  if (!p) return ''
  if (p.startsWith('http')) return p
  return `${req.protocol}://${req.get('host')}${p}`
}

const removeFileSafe = (filePath) => {
  try { fs.unlinkSync(filePath) } catch (e) {}

}

export const createVendor = async (req, res) => {
  try {
    const { name, mobile, address, bio, shopName, meta } = req.body
    if (!name || !mobile) {
      if (req.file) removeFileSafe(req.file.path)
      return res.status(400).json({ error: 'name and mobile required' })
    }
    const avatar = req.file ? `/uploads/vendors/${req.file.filename}` : (req.body.avatar || '')
    const vendor = new Vendor({
      name: String(name).trim(),
      mobile: String(mobile).trim(),
      address: address ? String(address).trim() : '',
      bio: bio ? String(bio).trim() : '',
      shopName: shopName ? String(shopName).trim() : '',
      avatar,
      meta: typeof meta === 'string' ? (() => { try { return JSON.parse(meta) } catch(e){ return {} } })() : (meta || {})
    })
    await vendor.save()
    return res.status(201).json({ success: true, vendor: { ...vendor.toObject(), avatar: asUrl(vendor.avatar, req) } })
  } catch (err) {
    if (req.file) removeFileSafe(req.file.path)
    return res.status(500).json({ error: 'create failed' })
  }
}

export const getProfile = async (req, res) => {
  try {
    const { id } = req.params
    const v = await Vendor.findById(id)
    if (!v) return res.status(404).json({ error: 'not found' })
    return res.status(200).json({ success: true, vendor: { ...v.toObject(), avatar: asUrl(v.avatar, req) } })
  } catch (err) {
    return res.status(500).json({ error: 'fetch failed' })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const { id } = req.params
    const body = req.body || {}
    const v = await Vendor.findById(id)
    if (!v) {
      if (req.file) removeFileSafe(req.file.path)
      return res.status(404).json({ error: 'not found' })
    }
    if (req.file) {
      const newAvatar = `/uploads/vendors/${req.file.filename}`
      if (v.avatar) {
        try { fs.unlinkSync(path.join(__dirname, '..', v.avatar)) } catch (e) {}
      }
      v.avatar = newAvatar
    } else if (body.avatar) {
      v.avatar = String(body.avatar).trim()
    }
    if (body.name) v.name = String(body.name).trim()
    if (body.mobile) v.mobile = String(body.mobile).trim()
    if (body.address !== undefined) v.address = String(body.address).trim()
    if (body.bio !== undefined) v.bio = String(body.bio).trim()
    if (body.shopName !== undefined) v.shopName = String(body.shopName).trim()
    if (body.meta) v.meta = typeof body.meta === 'string' ? (() => { try { return JSON.parse(body.meta) } catch(e){ return {} } })() : body.meta
    if (body.isActive !== undefined) v.isActive = body.isActive === 'false' ? false : Boolean(body.isActive)
    await v.save()
    return res.status(200).json({ success: true, vendor: { ...v.toObject(), avatar: asUrl(v.avatar, req) } })
  } catch (err) {
    if (req.file) removeFileSafe(req.file.path)
    return res.status(500).json({ error: 'update failed' })
  }
}

export const deleteProfile = async (req, res) => {
  try {
    const { id } = req.params
    const v = await Vendor.findById(id)
    if (!v) return res.status(404).json({ error: 'not found' })
    if (v.avatar) {
      try { fs.unlinkSync(path.join(__dirname, '..', v.avatar)) } catch (e) {}
    }
    await Vendor.deleteOne({ _id: id })
    return res.status(200).json({ success: true, message: 'deleted' })
  } catch (err) {
    return res.status(500).json({ error: 'delete failed' })
  }
}
