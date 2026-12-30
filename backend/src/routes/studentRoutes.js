const express = require('express');
const {
  getProfile,
  updateProfile,
  getDashboard,
  getSubjects,
  addSubject,
  getPerformance,
  getAttendance,
  getStudyLogs,
  createStudyLog,
  getProgress,
  getPrediction,
  getRecommendations,
  getFeedback,
  createFeedback,
  getStudentResources,
  getPredictionHistory,
  getStudyPlan,
  getQuizQuestions,
  submitQuiz,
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
router.get('/performance', getPerformance);
router.get('/attendance', getAttendance);
router.get('/study-logs', getStudyLogs);
router.post('/study-logs', createStudyLog);
router.get('/progress', getProgress);
router.get('/prediction', getPrediction);
router.get('/recommendations', getRecommendations);
router.get('/feedback', getFeedback);
router.post('/feedback', createFeedback);
router.get('/resources', getStudentResources);
router.get('/prediction-history', getPredictionHistory);
router.get('/study-plan', getStudyPlan);
router.get('/quiz', getQuizQuestions);
router.post('/quiz', submitQuiz);

module.exports = router;
