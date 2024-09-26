const { authenticate, optionalAuth } = require('./auth');
const { rateLimiter, authRateLimiter, strictRateLimiter } = require('./rateLimit');
const { logger, requestLogger, LOG_LEVELS } = require('./logger');
const { errorHandler, notFoundHandler } = require('./errorHandler');
const { requestIdMiddleware, generateRequestId } = require('./requestId');

module.exports = {
  // Authentication
  authenticate,
  optionalAuth,
  
  // Rate limiting
  rateLimiter,
  authRateLimiter,
  strictRateLimiter,
  
  // Logging
  logger,
  requestLogger,
  LOG_LEVELS,
  
  // Error handling
  errorHandler,
  notFoundHandler,
  
  // Request tracking
  requestIdMiddleware,
  generateRequestId
};
