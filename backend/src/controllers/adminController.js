const { pool } = require('../config/db');

const getPendingTeachers = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, account_status, auth_provider, created_at
       FROM users
       WHERE account_status = 'pending_teacher'
       ORDER BY created_at DESC`
    );
    return res.status(200).json({ pendingTeachers: rows });
  } catch (error) {
    console.error('Error fetching pending teachers:', error.message);
    return res.status(500).json({ error: 'Failed to load pending teachers' });
  }
};

const approveTeacher = async (req, res) => {
  const userId = Number(req.params.userId);
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE users
       SET role = 'teacher',
           account_status = 'active',
           updated_at = NOW()
       WHERE id = $1
       RETURNING id, name, email, role, account_status`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({ user: rows[0] });
  } catch (error) {
    console.error('Error approving teacher:', error.message);
    return res.status(500).json({ error: 'Failed to approve teacher' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, account_status, auth_provider, created_at
       FROM users
       ORDER BY created_at DESC`
    );
    return res.status(200).json({ users: rows });
  } catch (error) {
    console.error('Error fetching users:', error.message);
    return res.status(500).json({ error: 'Failed to load users' });
  }
};

const getAdminOverview = async (req, res) => {
  try {
    const [subjectsRes, resourcesRes, countsRes] = await Promise.all([
      pool.query('SELECT id, code, name, department, credits FROM subjects ORDER BY name ASC'),
      pool.query(
        `SELECT lr.id, lr.title, lr.resource_type, lr.url, lr.created_at, s.code AS subject_code
         FROM learning_resources lr
         JOIN subjects s ON s.id = lr.subject_id
         ORDER BY lr.created_at DESC
         LIMIT 20`
      ),
      pool.query(
        `SELECT
           (SELECT COUNT(*) FROM assessments) AS assessments_count,
           (SELECT COUNT(*) FROM study_logs) AS study_logs_count,
           (SELECT COUNT(*) FROM topic_feedback) AS feedback_count,
           (SELECT COUNT(*) FROM learning_resources) AS resources_count`
      ),
    ]);
    const c = countsRes.rows[0] || {};
    return res.status(200).json({
      subjects: subjectsRes.rows,
      resources: resourcesRes.rows.map((r) => ({
        id: r.id,
        title: r.title,
        resourceType: r.resource_type,
        url: r.url,
        subjectCode: r.subject_code,
        createdAt: r.created_at,
      })),
      activity: {
        assessments: Number(c.assessments_count || 0),
        studyLogs: Number(c.study_logs_count || 0),
        feedback: Number(c.feedback_count || 0),
        resources: Number(c.resources_count || 0),
      },
    });
  } catch (error) {
    console.error('Error loading admin overview:', error.message);
    return res.status(500).json({ error: 'Failed to load admin overview' });
  }
};

const deleteAdminResource = async (req, res) => {
  try {
    await pool.query('DELETE FROM learning_resources WHERE id = $1', [Number(req.params.id)]);
    return getAdminOverview(req, res);
  } catch (error) {
    console.error('Error deleting resource:', error.message);
    return res.status(500).json({ error: 'Failed to delete resource' });
  }
};

module.exports = {
  getPendingTeachers,
  approveTeacher,
  getAllUsers,
  getAdminOverview,
  deleteAdminResource,
};
