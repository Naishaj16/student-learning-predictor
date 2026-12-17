const { pool } = require('../config/db');
const { getTeacherDashboard } = require('../models/teacherModel');

const getDashboard = async (req, res) => {
  try {
    const data = await getTeacherDashboard();
    return res.status(200).json(data);
  } catch (error) {
    console.error('Error loading teacher dashboard:', error.message);
    return res.status(500).json({ error: 'Failed to load teacher dashboard' });
  }
};

const getSubjects = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, code, name FROM subjects ORDER BY name ASC'
    );
    return res.status(200).json({ subjects: rows });
  } catch (error) {
    console.error('Error loading subjects:', error.message);
    return res.status(500).json({ error: 'Failed to load subjects' });
  }
};

const VALID_ASSESSMENT_TYPES = new Set(['exam', 'quiz', 'assignment']);

const recordAssessment = async (req, res) => {
  try {
    const { studentId, subjectId, title, assessmentType, score, maxScore } = req.body || {};
    if (!studentId || !subjectId || !title || score === undefined) {
      return res.status(400).json({ error: 'studentId, subjectId, title, and score are required' });
    }

    const type = assessmentType ? String(assessmentType).toLowerCase() : 'exam';
    if (!VALID_ASSESSMENT_TYPES.has(type)) {
      return res.status(400).json({ error: 'assessmentType must be exam, quiz, or assignment' });
    }

    const numScore = Number(score);
    const numMax = maxScore ? Number(maxScore) : 100;
    if (Number.isNaN(numScore) || numScore < 0 || numScore > numMax) {
      return res.status(400).json({ error: 'Invalid score value' });
    }

    await pool.query(
      `INSERT INTO assessments (student_id, subject_id, title, assessment_type, score, max_score)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [Number(studentId), Number(subjectId), title.trim(), type, numScore, numMax]
    );

    const data = await getTeacherDashboard();
    return res.status(201).json(data);
  } catch (error) {
    console.error('Error recording assessment:', error.message);
    return res.status(500).json({ error: 'Failed to record assessment' });
  }
};

const recordAttendance = async (req, res) => {
  try {
    const { studentId, subjectId, attendedClasses, totalClasses } = req.body || {};
    if (!studentId || !subjectId || attendedClasses === undefined || totalClasses === undefined) {
      return res.status(400).json({
        error: 'studentId, subjectId, attendedClasses, and totalClasses are required',
      });
    }

    const attended = Number(attendedClasses);
    const total = Number(totalClasses);
    if (!Number.isInteger(attended) || !Number.isInteger(total) || attended < 0 || total < attended) {
      return res.status(400).json({ error: 'Invalid attendance class counts' });
    }

    await pool.query(
      `INSERT INTO attendance_records (student_id, subject_id, attended_classes, total_classes)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (student_id, subject_id)
       DO UPDATE SET attended_classes = EXCLUDED.attended_classes,
                     total_classes = EXCLUDED.total_classes`,
      [Number(studentId), Number(subjectId), attended, total]
    );

    const data = await getTeacherDashboard();
    return res.status(200).json(data);
  } catch (error) {
    console.error('Error recording attendance:', error.message);
    return res.status(500).json({ error: 'Failed to record attendance' });
  }
};

module.exports = {
  getDashboard,
  getSubjects,
  recordAssessment,
  recordAttendance,
};
