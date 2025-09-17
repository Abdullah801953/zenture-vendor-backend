import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const ensureDir = (dir) => {
  try { fs.mkdirSync(dir, { recursive: true }) } catch (e) {}
}

const createMulterConfig = (folderName) => {
  const uploadDir = path.join(__dirname, `../uploads/${folderName}`)
  ensureDir(uploadDir)
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const unique = Date.now() + '-' + Math.round(Math.random()*1e9)
      cb(null, `${folderName}-${unique}${path.extname(file.originalname)}`)
    }
  })
  const fileFilter = (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) cb(null, true)
    else cb(new Error('Only images allowed'), false)
  }
  return multer({ storage, fileFilter, limits: { fileSize: 8 * 1024 * 1024 } })
}

export const serviceUpload = createMulterConfig('services')
export const vendorsProfileUpload = createMulterConfig('vendorsProfile')
export default createMulterConfig
