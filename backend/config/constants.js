const path = require('path');

const ALLOWED_DOMAINS = [
  'Full Stack Development',
  'Data Analytics',
  'AI/ML',
];

const ALLOWED_STATUSES = [
  'Pending',
  'Shortlisted',
  'Selected',
  'Rejected',
];

const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const UPLOADS_DIR = process.env.VERCEL
  ? path.join('/tmp', 'uploads')
  : path.resolve(__dirname, '..', 'uploads');

module.exports = {
  ALLOWED_DOMAINS,
  ALLOWED_STATUSES,
  MAX_RESUME_SIZE_BYTES,
  UPLOADS_DIR,
};
