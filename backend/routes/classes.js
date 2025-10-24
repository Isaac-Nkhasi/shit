// backend/routes/classes.js
const express = require('express');
const { readDB, writeDB } = require('../db');
const router = express.Router();

// Insert sample classes if empty
function ensureSampleClasses() {
  const db = readDB();
  if (!db.classes || db.classes.length === 0) {
    db.classes = [
      { id: 1, class_name: 'Class A', faculty: 'ICT' },
      { id: 2, class_name: 'Class B', faculty: 'ICT' }
    ];
    writeDB(db);
  }
}

// Get all classes
router.get('/', (req, res) => {
  ensureSampleClasses();
  const db = readDB();
  res.json(db.classes);
});

// Get class by ID
router.get('/:id', (req, res) => {
  ensureSampleClasses();
  const db = readDB();
  const cls = db.classes.find(c => c.id === parseInt(req.params.id, 10));
  if (!cls) return res.status(404).json({ error: 'Class not found' });
  res.json(cls);
});

// Create a new class
router.post('/', (req, res) => {
  const db = readDB();
  const { class_name, faculty } = req.body;
  if (!class_name || !faculty) {
    return res.status(400).json({ error: 'Class name and faculty are required' });
  }
  if (db.classes.find(c => c.class_name === class_name)) {
    return res.status(400).json({ error: 'Class already exists' });
  }
  const newClass = {
    id: db.classes.length ? Math.max(...db.classes.map(c => c.id)) + 1 : 1,
    class_name,
    faculty
  };
  db.classes.push(newClass);
  writeDB(db);
  res.status(201).json({ message: 'Class created successfully', class: newClass });
});

// Update a class
router.put('/:id', (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id, 10);
  const idx = db.classes.findIndex(c => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Class not found' });
  const { class_name, faculty } = req.body;
  if (class_name) db.classes[idx].class_name = class_name;
  if (faculty) db.classes[idx].faculty = faculty;
  writeDB(db);
  res.json({ message: 'Class updated successfully', class: db.classes[idx] });
});

// Delete a class
router.delete('/:id', (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id, 10);
  const idx = db.classes.findIndex(c => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Class not found' });
  db.classes.splice(idx, 1);
  writeDB(db);
  res.json({ message: 'Class deleted successfully' });
});

module.exports = router;