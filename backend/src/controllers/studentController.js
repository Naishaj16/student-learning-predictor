const {
  getOrCreateStudentProfile,
  updateStudentProfile,
  getStudentSubjects,
  enrollStudentSubject,
  getStudentDashboard,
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

module.exports = {
  getProfile,
  updateProfile,
  getDashboard,
  getSubjects,
  addSubject,
};
