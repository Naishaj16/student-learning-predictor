const express = require('express');
const { getDashboard } = require('../controllers/teacherController');
const {
  verifyFirebaseToken,
  loadUserProfile,
  requireRole,
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyFirebaseToken, loadUserProfile, requireRole('teacher', 'admin'));
router.get('/dashboard', getDashboard);

module.exports = router;
