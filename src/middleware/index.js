const { authenticate, optionalAuth, requireRole, createRoleMiddleware } = require('./auth');
const { authLimiter, apiLimiter, createRateLimiter, strictLimiter } = require('./rateLimit');
const { createLogger, requestLogger, logAuthEvent, logSecurityEvent, formats } = require('./logger');

module.exports = {
  // Auth middleware
  authenticate,
  optionalAuth,
  requireRole,
  createRoleMiddleware,
  
  // Rate limiting
  authLimiter,
  apiLimiter,
  createRateLimiter,
  strictLimiter,
  
  // Logging
  createLogger,
  requestLogger,
  logAuthEvent,
  logSecurityEvent,
  logFormats: formats
};
