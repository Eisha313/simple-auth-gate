const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const env = require('./config/env');
const { connectDB } = require('./config/database');
const routes = require('./routes');
const { apiLimiter, requestLogger } = require('./middleware');
const { sendError } = require('./utils/responseHelper');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: env.corsOrigins,
  credentials: true
}));

// Request logging
app.use(requestLogger);

// Body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Rate limiting
app.use('/api/', apiLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: env.nodeEnv
  });
});

// API routes
app.use('/api', routes);

// 404 handler
app.use((req, res) => {
  sendError(res, 'Route not found', 404, 'NOT_FOUND');
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  
  const statusCode = err.statusCode || 500;
  const message = env.isDevelopment ? err.message : 'Internal server error';
  const code = err.code || 'INTERNAL_ERROR';
  
  sendError(res, message, statusCode, code, env.isDevelopment ? err.stack : undefined);
});

// Start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();
    
    app.listen(env.port, () => {
      console.log(`Server running on port ${env.port} in ${env.nodeEnv} mode`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
