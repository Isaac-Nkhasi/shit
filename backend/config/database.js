// config/database.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'luct-reporting',
  password: process.env.DB_PASSWORD || '5852',
  port: process.env.DB_PORT || 5433,
});

// Test connection
pool.on('connect', () => {
  console.log('✅ PostgreSQL Connected Successfully');
});

pool.on('error', (err) => {
  console.error('❌ PostgreSQL Connection Error:', err);
});

module.exports = pool;