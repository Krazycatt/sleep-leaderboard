const express = require('express');
const cors = require('cors');
require('dotenv').config();
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize database
const dbPath = path.join(__dirname, 'sleep-leaderboard.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const authRoutes = require('./routes/auth');
const classRoutes = require('./routes/classes');
const studentRoutes = require('./routes/students');
const sleepLogRoutes = require('./routes/sleep-logs');
const leaderboardRoutes = require('./routes/leaderboard');

// Use routes
app.use('/api/auth', authRoutes(db));
app.use('/api/classes', classRoutes(db));
app.use('/api/students', studentRoutes(db));
app.use('/api/sleep-logs', sleepLogRoutes(db));
app.use('/api/leaderboard', leaderboardRoutes(db));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Initialize database and start server
db.exec(require('fs').readFileSync(path.join(__dirname, 'db', 'schema.sql'), 'utf8'));

app.listen(PORT, () => {
  console.log(`Sleep Leaderboard API running on port ${PORT}`);
});

module.exports = app;
