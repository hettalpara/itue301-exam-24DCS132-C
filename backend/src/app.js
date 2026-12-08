const crypto = require('crypto');
const express = require('express');
const cors = require('cors');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'auto' || process.env.JWT_ROTATE_ON_START === 'true') {
  process.env.JWT_SECRET = crypto.randomBytes(48).toString('hex');
}
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();

// 1. Request logger (registered first to capture final status including errors)
app.use(requestLogger);

// 2. CORS & JSON body parsing
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// 3. Versioned API routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 4. 404 handler for unknown routes
app.use(notFoundHandler);

// 5. Central error-handling middleware (registered last)
app.use(errorHandler);

module.exports = app;
