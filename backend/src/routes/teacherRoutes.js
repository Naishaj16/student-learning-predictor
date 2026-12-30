const express = require('express');
const {
  getDashboard,
  getSubjects,
  recordAssessment,
  recordAttendance,
  getResources,
  createResource,
  deleteResource,
  getAnalytics,
} = require('../controllers/teacherController');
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
router.get('/resources', getResources);
router.post('/resources', createResource);
router.delete('/resources/:id', deleteResource);
router.get('/analytics', getAnalytics);

module.exports = router;
