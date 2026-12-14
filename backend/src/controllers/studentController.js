const {
  getOrCreateStudentProfile,
  updateStudentProfile,
  getStudentSubjects,
  enrollStudentSubject,
  getStudentDashboard,
  getStudentAssessments,
  getStudentAttendance,
  getStudentStudyLogs,
  addStudentStudyLog,
  getStudentTopicProgress,
} = require('../models/studentModel');

const getProfile = async (req, res) => {
  try {
    const profile = await getOrCreateStudentProfile(req.user.id);
    if (!profile) {
      return res.status(404).json({ error: 'Student profile not found' });
    }
    return res.status(200).json({ profile });
  } catch (error) {
    console.error('Error fetching student profile:', error.message);
    return res.status(500).json({ error: 'Failed to load student profile' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, student_code, department, course, semester, academic_year, institution } =
      req.body || {};

    if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
      return res.status(400).json({ error: 'Full name must be at least 2 characters' });
    }

    const profile = await updateStudentProfile(req.user.id, {
      name,
      student_code,
      department,
      course,
      semester,
      academic_year,
      institution,
    });

    return res.status(200).json({ profile });
  } catch (error) {
    console.error('Error updating student profile:', error.message);
    return res.status(500).json({ error: 'Failed to update student profile' });
  }
};

const getDashboard = async (req, res) => {
  try {
    const dashboard = await getStudentDashboard(req.user.id);
    return res.status(200).json(dashboard);
  } catch (error) {
    console.error('Error fetching student dashboard:', error.message);
    return res.status(500).json({ error: 'Failed to load student dashboard' });
  }
};

const getSubjects = async (req, res) => {
  try {
    const subjects = await getStudentSubjects(req.user.id);
    return res.status(200).json({ subjects });
  } catch (error) {
    console.error('Error fetching student subjects:', error.message);
    return res.status(500).json({ error: 'Failed to load subjects' });
  }
};

const addSubject = async (req, res) => {
  try {
    const { code, name, department, credits } = req.body || {};
    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'Subject code is required' });
    }
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Subject name is required' });
    }

    const subjects = await enrollStudentSubject(req.user.id, {
      code,
      name,
      department,
      credits,
    });

    return res.status(201).json({ subjects });
  } catch (error) {
    console.error('Error adding student subject:', error.message);
    return res.status(500).json({ error: 'Failed to add subject' });
  }
};

const getPerformance = async (req, res) => {
  try {
    const assessments = await getStudentAssessments(req.user.id);
    return res.status(200).json({ assessments });
  } catch (error) {
    console.error('Error fetching assessments:', error.message);
    return res.status(500).json({ error: 'Failed to load academic performance' });
  }
};

const getAttendance = async (req, res) => {
  try {
    const attendance = await getStudentAttendance(req.user.id);
    return res.status(200).json({ attendance });
  } catch (error) {
    console.error('Error fetching attendance:', error.message);
    return res.status(500).json({ error: 'Failed to load attendance' });
  }
};

const getStudyLogs = async (req, res) => {
  try {
    const studyLogs = await getStudentStudyLogs(req.user.id);
    return res.status(200).json({ studyLogs });
  } catch (error) {
    console.error('Error fetching study logs:', error.message);
    return res.status(500).json({ error: 'Failed to load study logs' });
  }
};

const createStudyLog = async (req, res) => {
  try {
    const { subjectId, hours, loggedAt } = req.body || {};
    if (!subjectId || !Number.isInteger(Number(subjectId))) {
      return res.status(400).json({ error: 'Valid subjectId is required' });
    }
    if (hours === undefined || Number(hours) <= 0 || Number(hours) > 24) {
      return res.status(400).json({ error: 'Hours must be between 0 and 24' });
    }

    const studyLogs = await addStudentStudyLog(req.user.id, { subjectId, hours, loggedAt });
    return res.status(201).json({ studyLogs });
  } catch (error) {
    console.error('Error creating study log:', error.message);
    return res.status(500).json({ error: 'Failed to log study hours' });
  }
};

const getProgress = async (req, res) => {
  try {
    const topics = await getStudentTopicProgress(req.user.id);
    return res.status(200).json({ topics });
  } catch (error) {
    console.error('Error fetching topic progress:', error.message);
    return res.status(500).json({ error: 'Failed to load learning progress' });
  }
};

const getPrediction = async (req, res) => {
  try {
    const dashboard = await getStudentDashboard(req.user.id);
    const { overallAverage, attendancePercentage, totalStudyHours } = dashboard.metrics;

    if (overallAverage === null) {
      return res.status(200).json({
        available: false,
        reason: 'No assessment records yet to generate a prediction.',
      });
    }

    const mlUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';
    const response = await fetch(`${mlUrl}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        avg_score: overallAverage,
        attendance_pct: attendancePercentage ?? 0,
        study_hours: totalStudyHours ?? 0,
        flagged_topics: dashboard.topicsNeedingAttention.length,
      }),
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'ML prediction service returned an error' });
    }

    const prediction = await response.json();
    return res.status(200).json({ available: true, ...prediction });
  } catch (error) {
    console.error('Error generating prediction:', error.message);
    return res.status(503).json({
      error: 'ML prediction service is currently unavailable. Start ml-service on port 8000.',
    });
  }
};

module.exports = {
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
};
