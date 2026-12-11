const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

const checkDatabaseConnection = async () => {
  if (!process.env.DB_HOST || !process.env.DB_NAME || !process.env.DB_USER) {
    return { configured: false, connected: false };
  }

  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    return { configured: true, connected: true };
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  checkDatabaseConnection,
};
