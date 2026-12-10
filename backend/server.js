require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const loggerMiddleware = require('./middleware/loggerMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { seedInitialDataIfEmpty } = require('./utils/seedData');

const authRoutes = require('./routes/authRoutes');
const foodRoutes = require('./routes/foodRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

// 1. Logging Middleware (registered first to log all incoming requests)
app.use(loggerMiddleware);

// Core Security & Body Parsing Middleware
const normalizeOrigin = (url) => (url ? url.trim().replace(/\/+$/, '') : '');
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      const normalizedOrigin = normalizeOrigin(origin);
      // Allow requests with no origin (e.g. Postman, curl, Render health checks), configured origins, or localhost dev
      if (
        !origin ||
        allowedOrigins.includes(normalizedOrigin) ||
        normalizedOrigin.startsWith('http://localhost:')
      ) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  const readyState = mongoose.connection.readyState;
  res.status(200).json({
    success: true,
    message: 'Canteen Pre-Order Management System API is running',
    dbConnected: readyState === 1,
    database: mongoose.connection.name || null,
    timestamp: new Date().toISOString(),
  });
});

// Root Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the Canteen Pre-Order Management System REST API',
    health: '/api/health',
  });
});

// Application Routes (Validation, Auth & Authorization middleware applied per-route)
app.use('/api/auth', authRoutes);
app.use('/api/foods', foodRoutes);
app.use('/api/orders', orderRoutes);

// 5. Error Handling Middleware (registered last after all routes)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;
const HOST = '0.0.0.0';

const startServer = async () => {
  await connectDB();
  await seedInitialDataIfEmpty();

  app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
