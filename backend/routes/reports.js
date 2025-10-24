// backend/routes/reports.js
const express = require('express');
const { readDB, writeDB } = require('../db');
const router = express.Router();

// Insert sample reports if empty
function ensureSampleReports() {
  const db = readDB();
  if (!db.reports || db.reports.length === 0) {
    db.reports = [
      {
        id: 1,
        lecturer_id: 2,
        class_id: 1,
        course_id: 1,
        week_of_reporting: 'Week 1',
        date_of_lecture: '2025-10-01',
        actual_students_present: 25,
        topic_taught: 'Intro to Web Apps',
        learning_outcomes: 'Understand basics',
        recommendations: 'More practice',
        venue: 'Room 101',
        scheduled_lecture_time: '10:00',
        created_at: new Date().toISOString()
      }
    ];
    writeDB(db);
  }
}

// Get all reports for the logged-in lecturer
router.get('/my-reports', (req, res) => {
  ensureSampleReports();
  const db = readDB();
  const { lecturer_id } = req.query;
  const reports = db.reports.filter(r => String(r.lecturer_id) === String(lecturer_id));
  res.json(reports);
});

// Create a new report
router.post('/', (req, res) => {
  const db = readDB();
  const {
    lecturer_id,
    class_id,
    course_id,
    week_of_reporting,
    date_of_lecture,
    actual_students_present,
    topic_taught,
    learning_outcomes,
    recommendations,
    venue,
    scheduled_lecture_time
  } = req.body;
  if (!lecturer_id || !class_id || !course_id || !week_of_reporting || !date_of_lecture ||
      !actual_students_present || !topic_taught || !learning_outcomes) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  const newReport = {
    id: db.reports.length ? Math.max(...db.reports.map(r => r.id)) + 1 : 1,
    lecturer_id,
    class_id,
    course_id,
    week_of_reporting,
    date_of_lecture,
    actual_students_present,
    topic_taught,
    learning_outcomes,
    recommendations: recommendations || '',
    venue: venue || '',
    scheduled_lecture_time: scheduled_lecture_time || '',
    created_at: new Date().toISOString()
  };
  db.reports.push(newReport);
  writeDB(db);
  res.status(201).json({ message: 'Report submitted successfully', report: newReport });
});

// Get report by ID
router.get('/:id', (req, res) => {
  ensureSampleReports();
  const db = readDB();
  const report = db.reports.find(r => r.id === parseInt(req.params.id, 10));
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.json(report);
});

// Get reports for student (by faculty)
router.get('/student-reports', (req, res) => {
  ensureSampleReports();
  const db = readDB();
  const { faculty } = req.query;
  // Find reports where class's faculty matches (requires classes in db)
  const classMap = (db.classes || []).reduce((acc, c) => { acc[c.id] = c; return acc; }, {});
  const reports = db.reports.filter(r => {
    const cl = classMap[r.class_id];
    return cl && cl.faculty === faculty;
  });
  res.json(reports);
});

// Get report details for student view
router.get('/student/:id', (req, res) => {
  ensureSampleReports();
  const db = readDB();
  const report = db.reports.find(r => r.id === parseInt(req.params.id, 10));
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.json(report);
});

// Delete a report
router.delete('/:id', (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id, 10);
  const idx = db.reports.findIndex(r => r.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Report not found' });
  db.reports.splice(idx, 1);
  writeDB(db);
  res.json({ message: 'Report deleted successfully' });
});
// Add these routes to your existing reports.js file:

// Get reports for student (reports from their faculty)
router.get('/student-reports', async (req, res) => {
  try {
    const { faculty } = req.query;
    
    const result = await pool.query(
      `SELECT r.*, c.course_name, c.course_code, cl.class_name, cl.faculty,
              u.name as lecturer_name,
              (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as average_rating,
              (SELECT COUNT(*) FROM ratings WHERE report_id = r.id) as rating_count
       FROM reports r
       LEFT JOIN courses c ON r.course_id = c.id
       LEFT JOIN classes cl ON r.class_id = cl.id
       LEFT JOIN users u ON r.lecturer_id = u.id
       WHERE cl.faculty = $1
       ORDER BY r.date_of_lecture DESC`,
      [faculty]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching student reports:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get report details for student view
router.get('/student/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      `SELECT r.*, c.course_name, c.course_code, cl.class_name, cl.faculty,
              u.name as lecturer_name,
              (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as average_rating,
              (SELECT COUNT(*) FROM ratings WHERE report_id = r.id) as rating_count
       FROM reports r
       LEFT JOIN courses c ON r.course_id = c.id
       LEFT JOIN classes cl ON r.class_id = cl.id
       LEFT JOIN users u ON r.lecturer_id = u.id
       WHERE r.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;