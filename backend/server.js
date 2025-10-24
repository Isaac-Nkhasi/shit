// server.js
console.log('Starting server.js (debug)');
const searchRoutes = require('./routes/search');
const programLeaderRoutes = require('./routes/programLeader');
const principalRoutes = require('./routes/principal');
const ratingRoutes = require('./routes/ratings');
const classRoutes = require('./routes/classes');
const courseRoutes = require('./routes/courses');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const reportRoutes = require('./routes/reports');
const userRoutes = require('./routes/users');
const exportRoutes = require('./routes/export');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/export', exportRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/program-leader', programLeaderRoutes);
app.use('/api/principal', principalRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);

// Test routes
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'LUCT Reporting API is working!',
    database: 'Connected successfully',
    timestamp: new Date().toISOString()
  });
});

// Test database connection
app.get('/api/db-test', async (req, res) => {
  try {
    const pool = require('./config/database');
    const result = await pool.query('SELECT NOW() as current_time');
    res.json({
      database: 'Connected successfully',
      currentTime: result.rows[0].current_time
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Database connection failed', 
      details: error.message 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'LUCT Reporting API',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

const PORT = process.env.PORT || 5000;

// Optionally initialize DB on startup when INIT_DB=true
if (process.env.INIT_DB === 'true') {
  const setupDatabase = require('./database/init');
  setupDatabase().then(() => {
    console.log('Database initialization complete (INIT_DB=true)');
  }).catch(err => {
    console.error('Database initialization failed on server start:', err.message || err);
  });
}

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Database: ${process.env.DB_NAME} on port ${process.env.DB_PORT}`);
  console.log(`🔗 Available endpoints:`);
  console.log(`   - http://localhost:${PORT}/api/health`);
  console.log(`   - http://localhost:${PORT}/api/test`);
  console.log(`   - http://localhost:${PORT}/api/db-test`);
  console.log(`   - http://localhost:${PORT}/api/auth/register`);
  console.log(`   - http://localhost:${PORT}/api/auth/login`);
});