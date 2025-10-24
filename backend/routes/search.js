// backend/routes/search.js
const express = require('express');
const pool = require('../config/database');
const router = express.Router();

// Global search across all modules
router.get('/global', async (req, res) => {
  try {
    const { query, role, userId } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const searchQuery = `%${query}%`;
    const results = {};

    // Search in courses
    const coursesResult = await pool.query(
      `SELECT id, course_code, course_name, stream 
       FROM courses 
       WHERE course_code ILIKE $1 OR course_name ILIKE $1
       LIMIT 10`,
      [searchQuery]
    );
    results.courses = coursesResult.rows;

    // Search in reports
    const reportsResult = await pool.query(
      `SELECT r.id, r.topic_taught, r.date_of_lecture, c.course_code, c.course_name, u.name as lecturer_name
       FROM reports r
       JOIN courses c ON r.course_id = c.id
       JOIN users u ON r.lecturer_id = u.id
       WHERE r.topic_taught ILIKE $1 OR c.course_name ILIKE $1 OR u.name ILIKE $1
       LIMIT 10`,
      [searchQuery]
    );
    results.reports = reportsResult.rows;

    // Search in users (lecturers)
    const usersResult = await pool.query(
      `SELECT id, name, email, role, faculty
       FROM users 
       WHERE (name ILIKE $1 OR email ILIKE $1) AND role IN ('lecturer', 'principal_lecturer', 'program_leader')
       LIMIT 10`,
      [searchQuery]
    );
    results.users = usersResult.rows;

    // Search in classes
    const classesResult = await pool.query(
      `SELECT id, class_name, faculty, venue
       FROM classes 
       WHERE class_name ILIKE $1 OR faculty ILIKE $1 OR venue ILIKE $1
       LIMIT 10`,
      [searchQuery]
    );
    results.classes = classesResult.rows;

    res.json({
      query,
      results,
      total_results: results.courses.length + results.reports.length + results.users.length + results.classes.length
    });
  } catch (error) {
    console.error('Error in global search:', error);
    res.status(500).json({ error: 'Server error during search' });
  }
});

// Module-specific searches
router.get('/reports', async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const searchQuery = `%${query}%`;
    const result = await pool.query(
      `SELECT r.*, c.course_code, c.course_name, cl.class_name, u.name as lecturer_name
       FROM reports r
       JOIN courses c ON r.course_id = c.id
       JOIN classes cl ON r.class_id = cl.id
       JOIN users u ON r.lecturer_id = u.id
       WHERE r.topic_taught ILIKE $1 OR 
             c.course_name ILIKE $1 OR 
             u.name ILIKE $1 OR
             r.learning_outcomes ILIKE $1 OR
             cl.class_name ILIKE $1
       ORDER BY r.date_of_lecture DESC`,
      [searchQuery]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error in reports search:', error);
    res.status(500).json({ error: 'Server error during search' });
  }
});

router.get('/courses', async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const searchQuery = `%${query}%`;
    const result = await pool.query(
      `SELECT c.*, u.name as lecturer_name
       FROM courses c
       LEFT JOIN users u ON c.lecturer_id = u.id
       WHERE c.course_code ILIKE $1 OR c.course_name ILIKE $1 OR u.name ILIKE $1 OR c.stream ILIKE $1
       ORDER BY c.course_code`,
      [searchQuery]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error in courses search:', error);
    res.status(500).json({ error: 'Server error during search' });
  }
});

module.exports = router;