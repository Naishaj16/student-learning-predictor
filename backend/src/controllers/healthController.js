const { checkDatabaseConnection } = require('../config/db');

const getHealth = async (req, res) => {
  let database = { configured: false, connected: false };

  try {
    database = await checkDatabaseConnection();
  } catch (error) {
    database = { configured: true, connected: false, error: error.message };
  }

  res.status(200).json({
    status: 'ok',
    service: 'learnwise-ai-backend',
    timestamp: new Date().toISOString(),
    database,
  });
};

module.exports = {
  getHealth,
};
