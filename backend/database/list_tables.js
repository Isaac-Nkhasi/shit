const pool = require('../config/database');

(async () => {
  try {
    const res = await pool.query("SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name");
    if (res.rows.length === 0) {
      console.log('No tables found in public schema');
    } else {
      console.log('Tables in public schema:');
      res.rows.forEach(r => console.log(` - ${r.table_name}`));
    }
  } catch (err) {
    console.error('Error querying tables:', err.message);
  } finally {
    await pool.end();
  }
})();