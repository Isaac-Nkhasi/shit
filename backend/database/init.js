// database/init.js
const pool = require('../config/database');
const fs = require('fs');
const path = require('path');

async function setupDatabase({ exitOnFinish = false } = {}) {
  try {
    console.log('🔄 Setting up database tables...');

    // Read and execute the SQL file
    const sqlPath = path.join(__dirname, 'setup.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    await pool.query(sql);
    console.log('✅ Database tables created successfully');

    // Test the connection with a simple query
    const result = await pool.query('SELECT NOW()');
    console.log('📅 Database time:', result.rows[0].now);

    if (exitOnFinish) {
      // Close pool and exit when script is run directly
      await pool.end();
      process.exit(0);
    }

    return true;
  } catch (error) {
    console.error('❌ Error setting up database:', error);
    if (exitOnFinish) {
      await pool.end();
      process.exit(1);
    }
    throw error;
  }
}

// If script is run directly (node database/init.js), call and exit
if (require.main === module) {
  setupDatabase({ exitOnFinish: true });
}

module.exports = setupDatabase;