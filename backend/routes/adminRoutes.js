const express = require('express');
const { authenticateAdmin } = require('../middleware/authMiddleware');
const {
  loginAdmin,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  getDashboardStats,
  getApplicationResume,
} = require('../controllers/adminController');

const router = express.Router();

router.post('/login', loginAdmin);

// Protect all admin routes below with JWT authentication
router.use(authenticateAdmin);

router.get('/stats', getDashboardStats);
router.get('/applications', getAllApplications);
router.get('/applications/:id', getApplicationById);
router.patch('/applications/:id/status', updateApplicationStatus);
router.get('/applications/:id/resume', getApplicationResume);

module.exports = router;
