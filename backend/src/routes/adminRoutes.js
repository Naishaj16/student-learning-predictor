const express = require('express');
const { getPendingTeachers, approveTeacher } = require('../controllers/adminController');
const {
  verifyFirebaseToken,
  loadUserProfile,
  requireRole,
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyFirebaseToken, loadUserProfile, requireRole('admin'));
router.get('/pending-teachers', getPendingTeachers);
router.post('/approve-teacher/:userId', approveTeacher);

module.exports = router;
