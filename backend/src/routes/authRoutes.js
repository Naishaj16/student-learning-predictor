const express = require('express');
const { syncUser, getMe, adminCheck } = require('../controllers/authController');
const {
  verifyFirebaseToken,
  loadUserProfile,
  requireRole,
} = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/sync', verifyFirebaseToken, syncUser);
router.get('/me', verifyFirebaseToken, loadUserProfile, getMe);
router.get('/admin-check', verifyFirebaseToken, loadUserProfile, requireRole('admin'), adminCheck);

module.exports = router;
