// backend/routes/ratings.js
const express = require('express');
const { readDB, writeDB } = require('../db');
const router = express.Router();

// Insert sample ratings if empty
function ensureSampleRatings() {
  const db = readDB();
  if (!db.ratings || db.ratings.length === 0) {
    db.ratings = [
      { id: 1, student_id: 3, report_id: 1, rating: 5, comment: 'Great lecture!', created_at: new Date().toISOString() }
    ];
    writeDB(db);
  }
}

// Submit a rating for a report
router.post('/', (req, res) => {
  const db = readDB();
  const {
    student_id,
    report_id,
    rating,
    comment
  } = req.body;
  if (!student_id || !report_id || !rating) {
    return res.status(400).json({ error: 'Student ID, Report ID, and Rating are required' });
  }
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5' });
  }
  if (db.ratings.find(r => r.student_id === student_id && r.report_id === report_id)) {
    return res.status(400).json({ error: 'You have already rated this report' });
  }
  const newRating = {
    id: db.ratings.length ? Math.max(...db.ratings.map(r => r.id)) + 1 : 1,
    student_id,
    report_id,
    rating,
    comment: comment || '',
    created_at: new Date().toISOString()
  };
  db.ratings.push(newRating);
  writeDB(db);
  res.status(201).json({ message: 'Rating submitted successfully', rating: newRating });
});

// Get ratings for a specific report
router.get('/report/:reportId', (req, res) => {
  ensureSampleRatings();
  const db = readDB();
  const { reportId } = req.params;
  const ratings = db.ratings.filter(r => String(r.report_id) === String(reportId));
  const average_rating = ratings.length ? (ratings.reduce((sum, r) => sum + Number(r.rating), 0) / ratings.length) : 0;
  res.json({
    ratings,
    average_rating,
    total_ratings: ratings.length
  });
});

// Get student's ratings
router.get('/student/:studentId', (req, res) => {
  ensureSampleRatings();
  const db = readDB();
  const { studentId } = req.params;
  const ratings = db.ratings.filter(r => String(r.student_id) === String(studentId));
  res.json(ratings);
});

module.exports = router;