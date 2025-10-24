// backend/database/sample-data.js
const pool = require('../config/database');

async function insertSampleData() {
  try {
    console.log('🔄 Inserting sample data...');

    // Insert sample classes
    await pool.query(`
      INSERT INTO classes (class_name, faculty, total_registered_students, venue, scheduled_time) VALUES
      ('BIT-1A', 'ICT', 45, 'Room 101', '08:00:00'),
      ('BIT-1B', 'ICT', 42, 'Room 102', '10:00:00'),
      ('DIT-1A', 'ICT', 38, 'Room 201', '14:00:00'),
      ('DIT-1B', 'ICT', 40, 'Room 202', '16:00:00')
      ON CONFLICT DO NOTHING;
    `);

    // Insert sample courses
    await pool.query(`
      INSERT INTO courses (course_code, course_name, stream) VALUES
      ('DIWA2110', 'Web Application Development', 'ICT'),
      ('DINM2110', 'Network Management', 'ICT'),
      ('DIDS2110', 'Database Systems', 'ICT'),
      ('DIPR2110', 'Programming Fundamentals', 'ICT')
      ON CONFLICT (course_code) DO NOTHING;
    `);

    console.log('✅ Sample data inserted successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error inserting sample data:', error);
    process.exit(1);
  }
}

insertSampleData();