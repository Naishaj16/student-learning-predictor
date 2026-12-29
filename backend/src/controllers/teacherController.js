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

const VALID_RESOURCE_TYPES = new Set(['notes', 'pdf', 'video', 'practice']);

const getResources = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT lr.id, lr.title, lr.resource_type, lr.url, lr.description, lr.created_at,
              s.id AS subject_id, s.code AS subject_code, s.name AS subject_name
       FROM learning_resources lr
       JOIN subjects s ON s.id = lr.subject_id
       ORDER BY lr.created_at DESC, lr.id DESC`
    );
    return res.status(200).json({
      resources: rows.map((r) => ({
        id: r.id,
        subjectId: r.subject_id,
        subjectCode: r.subject_code,
        subjectName: r.subject_name,
        title: r.title,
        resourceType: r.resource_type,
        url: r.url,
        description: r.description,
        createdAt: r.created_at,
      })),
    });
  } catch (error) {
    console.error('Error loading resources:', error.message);
    return res.status(500).json({ error: 'Failed to load resources' });
  }
};

const createResource = async (req, res) => {
  try {
    const { subjectId, title, resourceType, url, description } = req.body || {};
    if (!subjectId || !title || !url) {
      return res.status(400).json({ error: 'subjectId, title, and url are required' });
    }
    const type = resourceType ? String(resourceType).toLowerCase() : 'notes';
    if (!VALID_RESOURCE_TYPES.has(type)) {
      return res.status(400).json({ error: 'resourceType must be notes, pdf, video, or practice' });
    }
    await pool.query(
      `INSERT INTO learning_resources (subject_id, uploaded_by, title, resource_type, url, description)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [Number(subjectId), req.user.id, String(title).trim(), type, String(url).trim(), description ? String(description).trim() : null]
    );
    return getResources(req, res);
  } catch (error) {
    console.error('Error creating resource:', error.message);
    return res.status(500).json({ error: 'Failed to create resource' });
  }
};

const deleteResource = async (req, res) => {
  try {
    await pool.query('DELETE FROM learning_resources WHERE id = $1', [Number(req.params.id)]);
    return getResources(req, res);
  } catch (error) {
    console.error('Error deleting resource:', error.message);
    return res.status(500).json({ error: 'Failed to delete resource' });
  }
};

module.exports = {
  getDashboard,
  getSubjects,
  recordAssessment,
  recordAttendance,
  getResources,
  createResource,
  deleteResource,
};
