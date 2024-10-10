const { verifyToken, isTokenExpiringSoon } = require('../config/jwt');
const { sendError } = require('../utils/responseHelper');
const User = require('../models/User');

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return sendError(res, 'Authorization header is required', 401);
    }
    
    // Support both 'Bearer token' and 'token' formats
    let token;
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    } else {
      token = authHeader;
    }
    
    if (!token || token.trim() === '') {
      return sendError(res, 'Token is required', 401);
    }
    
    // Verify token
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (error) {
      if (error.code === 'TOKEN_EXPIRED') {
        return sendError(res, 'Token has expired', 401, { code: 'TOKEN_EXPIRED' });
      }
      if (error.code === 'TOKEN_INVALID') {
        return sendError(res, 'Invalid token', 401, { code: 'TOKEN_INVALID' });
      }
      if (error.code === 'TOKEN_NOT_ACTIVE') {
        return sendError(res, 'Token not yet active', 401, { code: 'TOKEN_NOT_ACTIVE' });
      }
      return sendError(res, 'Authentication failed', 401);
    }
    
    // Check if user still exists
    const user = await User.findById(decoded.userId);
    if (!user) {
      return sendError(res, 'User no longer exists', 401);
    }
    
    // Check if user is active
    if (user.isActive === false) {
      return sendError(res, 'User account is deactivated', 403);
    }
    
    // Attach user and token info to request
    req.user = user;
    req.userId = decoded.userId;
    req.tokenPayload = decoded;
    
    // Add warning header if token is expiring soon
    if (isTokenExpiringSoon(token, 600)) { // 10 minutes
      res.set('X-Token-Expiring-Soon', 'true');
    }
    
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return sendError(res, 'Authentication failed', 500);
  }
}

/**
 * Optional authentication middleware
 * Attaches user if token is valid, but doesn't require it
 */
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return next();
    }
    
    let token;
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    } else {
      token = authHeader;
    }
    
    if (!token || token.trim() === '') {
      return next();
    }
    
    try {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.userId);
      
      if (user && user.isActive !== false) {
        req.user = user;
        req.userId = decoded.userId;
        req.tokenPayload = decoded;
      }
    } catch {
      // Token invalid or expired, continue without user
    }
    
    next();
  } catch (error) {
    console.error('Optional auth error:', error);
    next();
  }
}

/**
 * Role-based authorization middleware
 * @param {string[]} allowedRoles - Array of allowed roles
 * @returns {Function} Middleware function
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }
    
    const userRole = req.user.role || req.tokenPayload?.role || 'user';
    
    if (!allowedRoles.includes(userRole)) {
      return sendError(res, 'Insufficient permissions', 403);
    }
    
    next();
  };
}

/**
 * Require specific user or admin
 * Allows users to access their own resources or admins to access any
 */
function requireSelfOrAdmin(userIdParam = 'id') {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }
    
    const targetUserId = req.params[userIdParam];
    const currentUserId = req.userId;
    const userRole = req.user.role || 'user';
    
    // Allow if accessing own resource or if admin
    if (targetUserId === currentUserId || userRole === 'admin') {
      return next();
    }
    
    return sendError(res, 'Access denied', 403);
  };
}

module.exports = {
  authenticate,
  optionalAuth,
  authorize,
  requireSelfOrAdmin
};
