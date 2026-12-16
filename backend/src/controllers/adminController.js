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

module.exports = {
  getPendingTeachers,
  approveTeacher,
  getAllUsers,
};
