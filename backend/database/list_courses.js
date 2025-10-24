const pool = require('../config/database');

(async () => {
  try {
    const res = await pool.query('SELECT id, course_code, course_name FROM courses ORDER BY id');
    if (res.rows.length === 0) {
      console.log('No courses found');
    } else {
      console.log('Courses in database:');
      res.rows.forEach(r => console.log(`ID: ${r.id} | Code: ${r.course_code} | Name: ${r.course_name}`));
    }
  } catch (err) {
    console.error('Error querying courses:', err.message);
  } finally {
    await pool.end();
  }
})();
