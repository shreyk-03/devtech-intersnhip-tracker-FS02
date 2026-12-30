const express = require('express');
const { uploadResume } = require('../middleware/uploadMiddleware');
const {
  registerApplication,
  trackApplication,
} = require('../controllers/applicationController');

const router = express.Router();

router.post('/', uploadResume.single('resume'), registerApplication);
router.get('/track/:applicationId', trackApplication);

module.exports = router;
