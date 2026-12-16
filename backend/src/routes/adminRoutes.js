const express = require('express');
const { getPendingTeachers, approveTeacher, getAllUsers } = require('../controllers/adminController');
const {
  verifyFirebaseToken,
  loadUserProfile,
  requireRole,
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyFirebaseToken, loadUserProfile, requireRole('admin'));
router.get('/pending-teachers', getPendingTeachers);
router.post('/approve-teacher/:userId', approveTeacher);
router.get('/users', getAllUsers);

module.exports = router;
