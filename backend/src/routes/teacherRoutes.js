const express = require('express');
const { getDashboard, getSubjects, recordAssessment } = require('../controllers/teacherController');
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

module.exports = router;
