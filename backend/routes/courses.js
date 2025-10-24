// backend/routes/courses.js
const express = require('express');
const { readDB, writeDB } = require('../db');
const router = express.Router();


// Insert sample data if empty
function ensureSampleCourses() {
  const db = readDB();
  if (!db.courses || db.courses.length === 0) {
    db.courses = [
      { id: 1, course_code: 'DIWA2110', course_name: 'Web Application Development', stream: 'ICT', lecturer_id: 1, created_at: new Date().toISOString() },
      { id: 2, course_code: 'DINM2110', course_name: 'Network Management', stream: 'ICT', lecturer_id: 1, created_at: new Date().toISOString() }
    ];
    writeDB(db);
  }
}

// Get all courses
router.get('/', (req, res) => {
  ensureSampleCourses();
  const db = readDB();
  res.json(db.courses);
});


// Create a new course
router.post('/', (req, res) => {
  const db = readDB();
  const { course_code, course_name, stream, lecturer_id } = req.body;
  if (!course_code || !course_name || !stream) {
    return res.status(400).json({ error: 'Course code, name, and stream are required' });
  }
  if (db.courses.find(c => c.course_code === course_code)) {
    return res.status(400).json({ error: 'Course code already exists' });
  }
  const newCourse = {
    id: db.courses.length ? Math.max(...db.courses.map(c => c.id)) + 1 : 1,
    course_code,
    course_name,
    stream,
    lecturer_id: lecturer_id || null,
    created_at: new Date().toISOString()
  };
  db.courses.push(newCourse);
  writeDB(db);
  res.status(201).json({ message: 'Course created successfully', course: newCourse });
});

// Delete a course by ID
router.delete('/:id', (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id, 10);
  const idx = db.courses.findIndex(c => c.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Course not found' });
  }
  // Optionally check for dependent reports, etc.
  db.courses.splice(idx, 1);
  writeDB(db);
  res.json({ message: 'Course deleted successfully' });
});

module.exports = router;