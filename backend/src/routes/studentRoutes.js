const express = require('express');
const {
  getProfile,
  updateProfile,
  getDashboard,
  getSubjects,
  addSubject,
} = require('../controllers/studentController');
const {
  verifyFirebaseToken,
  loadUserProfile,
  requireRole,
} = require('../middleware/authMiddleware');

const router = express.Router();

// All student routes require valid Firebase auth, loaded PostgreSQL user, and 'student' role
router.use(verifyFirebaseToken, loadUserProfile, requireRole('student'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/dashboard', getDashboard);
router.get('/subjects', getSubjects);
router.post('/subjects', addSubject);

module.exports = router;
