// backend/routes/principal.js
const express = require('express');
const pool = require('../config/database');
const router = express.Router();

// Get all courses and lectures under PRL's stream
router.get('/courses', async (req, res) => {
  try {
    const { faculty } = req.query;
    
    const result = await pool.query(
      `SELECT c.*, u.name as lecturer_name, 
              COUNT(r.id) as report_count,
              AVG(rat.rating) as average_rating
       FROM courses c
       LEFT JOIN users u ON c.lecturer_id = u.id
       LEFT JOIN reports r ON c.id = r.course_id
       LEFT JOIN ratings rat ON r.id = rat.report_id
       WHERE c.stream = $1
       GROUP BY c.id, u.name
       ORDER BY c.course_code`,
      [faculty]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching PRL courses:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all reports for PRL's stream with feedback capability
router.get('/reports', async (req, res) => {
  try {
    const { faculty } = req.query;
    
    const result = await pool.query(
      `SELECT r.*, c.course_name, c.course_code, cl.class_name, cl.faculty,
              u.name as lecturer_name,
              (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as average_rating,
              (SELECT COUNT(*) FROM ratings WHERE report_id = r.id) as rating_count,
              r.feedback as principal_feedback
       FROM reports r
       LEFT JOIN courses c ON r.course_id = c.id
       LEFT JOIN classes cl ON r.class_id = cl.id
       LEFT JOIN users u ON r.lecturer_id = u.id
       WHERE cl.faculty = $1 OR c.stream = $1
       ORDER BY r.date_of_lecture DESC`,
      [faculty]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching PRL reports:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add feedback to a report
router.post('/reports/:id/feedback', async (req, res) => {
  try {
    const { id } = req.params;
    const { feedback } = req.body;

    const result = await pool.query(
      'UPDATE reports SET feedback = $1 WHERE id = $2 RETURNING *',
      [feedback, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json({
      message: 'Feedback added successfully',
      report: result.rows[0]
    });
  } catch (error) {
    console.error('Error adding feedback:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get monitoring statistics for PRL's stream
router.get('/statistics', async (req, res) => {
  try {
    const { faculty } = req.query;
    
    // Course statistics
    const courseStats = await pool.query(
      `SELECT COUNT(DISTINCT c.id) as total_courses,
              COUNT(DISTINCT u.id) as total_lecturers,
              COUNT(DISTINCT cl.id) as total_classes
       FROM courses c
       LEFT JOIN users u ON c.lecturer_id = u.id
       LEFT JOIN classes cl ON cl.faculty = $1
       WHERE c.stream = $1`,
      [faculty]
    );

    // Report statistics
    const reportStats = await pool.query(
      `SELECT COUNT(*) as total_reports,
              AVG(actual_students_present) as avg_attendance,
              COUNT(DISTINCT lecturer_id) as reporting_lecturers
       FROM reports r
       LEFT JOIN courses c ON r.course_id = c.id
       LEFT JOIN classes cl ON r.class_id = cl.id
       WHERE c.stream = $1 OR cl.faculty = $1`,
      [faculty]
    );

    // Rating statistics
    const ratingStats = await pool.query(
      `SELECT AVG(rat.rating) as avg_rating,
              COUNT(rat.id) as total_ratings
       FROM ratings rat
       LEFT JOIN reports r ON rat.report_id = r.id
       LEFT JOIN courses c ON r.course_id = c.id
       LEFT JOIN classes cl ON r.class_id = cl.id
       WHERE c.stream = $1 OR cl.faculty = $1`,
      [faculty]
    );

    res.json({
      courses: courseStats.rows[0],
      reports: reportStats.rows[0],
      ratings: ratingStats.rows[0]
    });
  } catch (error) {
    console.error('Error fetching PRL statistics:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get lecturers in PRL's stream
router.get('/lecturers', async (req, res) => {
  try {
    const { faculty } = req.query;
    
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, 
              COUNT(DISTINCT c.id) as course_count,
              COUNT(DISTINCT r.id) as report_count,
              AVG(rat.rating) as avg_rating
       FROM users u
       LEFT JOIN courses c ON u.id = c.lecturer_id AND c.stream = $1
       LEFT JOIN reports r ON u.id = r.lecturer_id
       LEFT JOIN ratings rat ON r.id = rat.report_id
       WHERE u.role = 'lecturer' AND (c.stream = $1 OR u.faculty = $1)
       GROUP BY u.id, u.name, u.email
       ORDER BY u.name`,
      [faculty]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching PRL lecturers:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;