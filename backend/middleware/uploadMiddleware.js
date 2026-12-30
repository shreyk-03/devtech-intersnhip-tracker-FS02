const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { MAX_RESUME_SIZE_BYTES, UPLOADS_DIR } = require('../config/constants');

// Ensure uploads directory exists at startup
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, _file, cb) => {
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    cb(null, `resume-${uniqueSuffix}.pdf`);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isPdfMime = file.mimetype === 'application/pdf';
  const isPdfExt = ext === '.pdf';

  if (!isPdfMime || !isPdfExt) {
    const err = new Error('Only PDF resume files (.pdf) are allowed.');
    err.statusCode = 400;
    return cb(err);
  }

  return cb(null, true);
}

const uploadResume = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_RESUME_SIZE_BYTES,
    files: 1,
  },
});

/**
 * Checks whether a saved file starts with the PDF magic header (%PDF-).
 */
async function isGenuinePdf(filePath) {
  const handle = await fs.promises.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(5);
    const { bytesRead } = await handle.read(buffer, 0, 5, 0);
    if (bytesRead < 5) {
      return false;
    }
    return buffer.toString('ascii') === '%PDF-';
  } finally {
    await handle.close();
  }
}

/**
 * Safely deletes a file if it exists on disk.
 */
async function removeUploadedFile(filePath) {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error('Failed to clean up uploaded file:', err.message);
    }
  }
}

module.exports = {
  uploadResume,
  isGenuinePdf,
  removeUploadedFile,
};
