// Delete a course by ID
router.delete('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log('[DELETE] Attempting to delete course with id:', id);
    const result = await pool.query('DELETE FROM courses WHERE id = $1 RETURNING *', [id]);
    console.log('[DELETE] Rows deleted:', result.rows.length);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found', id });
    }
    res.json({ message: 'Course deleted successfully', course: result.rows[0] });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ error: error.message });
  }
});
// backend/routes/programLeader.js
const express = require('express');
const pool = require('../config/database');
const router = express.Router();

// Get all courses for program management
router.get('/courses', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, u.name as lecturer_name, 
              COUNT(r.id) as report_count,
              AVG(rat.rating) as average_rating
       FROM courses c
       LEFT JOIN users u ON c.lecturer_id = u.id
       LEFT JOIN reports r ON c.id = r.course_id
       LEFT JOIN ratings rat ON r.id = rat.report_id
       GROUP BY c.id, u.name
       ORDER BY c.course_code`
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching PL courses:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add a new course
router.post('/courses', async (req, res) => {
  try {
    const {
      course_code,
      course_name,
      stream,
      lecturer_id
    } = req.body;

    // Validate required fields
    if (!course_code || !course_name || !stream) {
      return res.status(400).json({ error: 'Course code, name, and stream are required' });
    }

    // Check if course code already exists
    const existingCourse = await pool.query(
      'SELECT * FROM courses WHERE course_code = $1',
      [course_code]
    );

    if (existingCourse.rows.length > 0) {
      return res.status(400).json({ error: 'Course code already exists' });
    }

    const result = await pool.query(
      `INSERT INTO courses (course_code, course_name, stream, lecturer_id) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [course_code, course_name, stream, lecturer_id]
    );

    res.status(201).json({
      message: 'Course created successfully',
      course: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Assign lecturer to course
router.put('/courses/:id/assign-lecturer', async (req, res) => {
  try {
    const { id } = req.params;
    const { lecturer_id } = req.body;

    const result = await pool.query(
      'UPDATE courses SET lecturer_id = $1 WHERE id = $2 RETURNING *',
      [lecturer_id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({
      message: 'Lecturer assigned successfully',
      course: result.rows[0]
    });
  } catch (error) {
    console.error('Error assigning lecturer:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all reports with PRL feedback
router.get('/reports', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, c.course_name, c.course_code, cl.class_name, cl.faculty,
              u.name as lecturer_name, u2.name as principal_name,
              (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as average_rating,
              (SELECT COUNT(*) FROM ratings WHERE report_id = r.id) as rating_count,
              r.feedback as principal_feedback
       FROM reports r
       LEFT JOIN courses c ON r.course_id = c.id
       LEFT JOIN classes cl ON r.class_id = cl.id
       LEFT JOIN users u ON r.lecturer_id = u.id
       LEFT JOIN users u2 ON c.lecturer_id = u2.id
       WHERE r.feedback IS NOT NULL
       ORDER BY r.date_of_lecture DESC`
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching PL reports:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all lecturers for assignment
router.get('/lecturers', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.faculty,
              COUNT(DISTINCT c.id) as assigned_courses,
              COUNT(DISTINCT r.id) as total_reports,
              AVG(rat.rating) as average_rating
       FROM users u
       LEFT JOIN courses c ON u.id = c.lecturer_id
       LEFT JOIN reports r ON u.id = r.lecturer_id
       LEFT JOIN ratings rat ON r.id = rat.report_id
       WHERE u.role = 'lecturer'
       GROUP BY u.id, u.name, u.email, u.faculty
       ORDER BY u.name`
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching PL lecturers:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all classes for management
router.get('/classes', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT cl.*, 
              COUNT(DISTINCT r.id) as report_count,
              AVG(r.actual_students_present) as avg_attendance
       FROM classes cl
       LEFT JOIN reports r ON cl.id = r.class_id
       GROUP BY cl.id
       ORDER BY cl.class_name`
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching PL classes:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get program statistics
router.get('/statistics', async (req, res) => {
  try {
    // Course statistics
    const courseStats = await pool.query(
      `SELECT COUNT(*) as total_courses,
              COUNT(DISTINCT lecturer_id) as assigned_courses,
              COUNT(DISTINCT stream) as total_streams
       FROM courses`
    );

    // Lecturer statistics
    const lecturerStats = await pool.query(
      `SELECT COUNT(*) as total_lecturers,
              AVG(course_count) as avg_courses_per_lecturer
       FROM (
         SELECT u.id, COUNT(c.id) as course_count
         FROM users u
         LEFT JOIN courses c ON u.id = c.lecturer_id
         WHERE u.role = 'lecturer'
         GROUP BY u.id
       ) as lecturer_courses`
    );

    // Report statistics
    const reportStats = await pool.query(
      `SELECT COUNT(*) as total_reports,
              AVG(actual_students_present) as avg_attendance,
              COUNT(DISTINCT lecturer_id) as active_lecturers
       FROM reports`
    );

    // Rating statistics
    const ratingStats = await pool.query(
      `SELECT AVG(rating) as avg_rating,
              COUNT(*) as total_ratings
       FROM ratings`
    );

    res.json({
      courses: courseStats.rows[0],
      lecturers: lecturerStats.rows[0],
      reports: reportStats.rows[0],
      ratings: ratingStats.rows[0]
    });
  } catch (error) {
    console.error('Error fetching PL statistics:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;