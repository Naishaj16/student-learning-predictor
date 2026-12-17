const express = require('express');
const { getDashboard, getSubjects, recordAssessment, recordAttendance } = require('../controllers/teacherController');
const {
  verifyFirebaseToken,
  loadUserProfile,
  requireRole,
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyFirebaseToken, loadUserProfile, requireRole('teacher', 'admin'));
router.get('/dashboard', getDashboard);
router.get('/subjects', getSubjects);
router.post('/assessments', recordAssessment);
router.post('/attendance', recordAttendance);

module.exports = router;
