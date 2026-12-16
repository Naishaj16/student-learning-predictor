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

const recordAssessment = async (req, res) => {
  try {
    const { studentId, subjectId, title, score, maxScore } = req.body || {};
    if (!studentId || !subjectId || !title || score === undefined) {
      return res.status(400).json({ error: 'studentId, subjectId, title, and score are required' });
    }

    const numScore = Number(score);
    const numMax = maxScore ? Number(maxScore) : 100;
    if (Number.isNaN(numScore) || numScore < 0 || numScore > numMax) {
      return res.status(400).json({ error: 'Invalid score value' });
    }

    await pool.query(
      `INSERT INTO assessments (student_id, subject_id, title, score, max_score)
       VALUES ($1, $2, $3, $4, $5)`,
      [Number(studentId), Number(subjectId), title.trim(), numScore, numMax]
    );

    const data = await getTeacherDashboard();
    return res.status(201).json(data);
  } catch (error) {
    console.error('Error recording assessment:', error.message);
    return res.status(500).json({ error: 'Failed to record assessment' });
  }
};

module.exports = {
  getDashboard,
  getSubjects,
  recordAssessment,
};
