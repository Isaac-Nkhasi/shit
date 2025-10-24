// backend/routes/users.js
const express = require('express');
const { readDB, writeDB } = require('../db');
const router = express.Router();

// Insert sample users if empty
function ensureSampleUsers() {
  const db = readDB();
  if (!db.users || db.users.length === 0) {
    db.users = [
      { id: 1, email: 'admin@demo.com', password: 'admin123', name: 'Admin User', role: 'admin', faculty: 'ICT' },
      { id: 2, email: 'lecturer@demo.com', password: 'lecturer123', name: 'Lecturer One', role: 'lecturer', faculty: 'ICT' },
      { id: 3, email: 'student@demo.com', password: 'student123', name: 'Student One', role: 'student', faculty: 'ICT' }
    ];
    writeDB(db);
  }
}

// Get all users
router.get('/', (req, res) => {
  ensureSampleUsers();
  const db = readDB();
  res.json(db.users);
});

// Get user by ID
router.get('/:id', (req, res) => {
  ensureSampleUsers();
  const db = readDB();
  const user = db.users.find(u => u.id === parseInt(req.params.id, 10));
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// Create a new user
router.post('/', (req, res) => {
  const db = readDB();
  const { email, password, name, role, faculty } = req.body;
  if (!email || !password || !name || !role) {
    return res.status(400).json({ error: 'Email, password, name, and role are required' });
  }
  if (db.users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'User already exists' });
  }
  const newUser = {
    id: db.users.length ? Math.max(...db.users.map(u => u.id)) + 1 : 1,
    email,
    password, // In production, hash this!
    name,
    role,
    faculty: faculty || null
  };
  db.users.push(newUser);
  writeDB(db);
  res.status(201).json({ message: 'User created successfully', user: newUser });
});

// Update a user
router.put('/:id', (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id, 10);
  const idx = db.users.findIndex(u => u.id === id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  const { email, password, name, role, faculty } = req.body;
  if (email) db.users[idx].email = email;
  if (password) db.users[idx].password = password;
  if (name) db.users[idx].name = name;
  if (role) db.users[idx].role = role;
  if (faculty) db.users[idx].faculty = faculty;
  writeDB(db);
  res.json({ message: 'User updated successfully', user: db.users[idx] });
});

// Delete a user
router.delete('/:id', (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id, 10);
  const idx = db.users.findIndex(u => u.id === id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  db.users.splice(idx, 1);
  writeDB(db);
  res.json({ message: 'User deleted successfully' });
});

module.exports = router;