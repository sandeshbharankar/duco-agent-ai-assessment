const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');
const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const allowed = new Map([['image/png', '.png'], ['image/jpeg', '.jpg'], ['application/pdf', '.pdf'], ['text/plain', '.txt']]);
const upload = multer({
  storage: multer.diskStorage({ destination: uploadDir, filename: (req, file, cb) => cb(null, `${randomUUID()}${allowed.get(file.mimetype) || ''}`) }),
  limits: { fileSize: Number(process.env.MAX_UPLOAD_SIZE_MB || 10) * 1024 * 1024, files: 6 },
  fileFilter: (req, file, cb) => allowed.has(file.mimetype) ? cb(null, true) : cb(Object.assign(new Error('Only PNG, JPG, JPEG, PDF, and TXT files are allowed.'), { status: 400, expose: true }))
});
module.exports = { upload };
