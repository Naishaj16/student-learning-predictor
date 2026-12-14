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

module.exports = {
  getDashboard,
};
