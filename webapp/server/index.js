require('./env');
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const sessionRoutes = require('./routes/sessions');
const notificationRoutes = require('./routes/notifications');

const app = express();
const PORT = 3001;
const {
  DB_USER = 'ali',
  DB_NAME = 'projectdb',
} = process.env;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'AUI Makeup Session API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║  AUI Makeup Session API                 ║
  ║  Running on http://localhost:${PORT}       ║
  ║  Database: ${DB_NAME} (user: ${DB_USER})        ║
  ╚══════════════════════════════════════════╝
  `);
});
