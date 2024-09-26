const crypto = require('crypto');

/**
 * Generate a unique request ID
 * @returns {string} Unique request identifier
 */
function generateRequestId() {
  return crypto.randomUUID();
}

/**
 * Request ID middleware
 * Adds a unique identifier to each request for tracking
 */
function requestIdMiddleware(req, res, next) {
  // Check for existing request ID from upstream proxy
  const existingId = req.headers['x-request-id'] || req.headers['x-correlation-id'];
  
  // Use existing ID or generate new one
  req.requestId = existingId || generateRequestId();
  
  // Add request ID to response headers
  res.setHeader('X-Request-ID', req.requestId);
  
  next();
}

module.exports = {
  requestIdMiddleware,
  generateRequestId
};
