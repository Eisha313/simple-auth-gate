const { verifyToken, isTokenExpired, decodeToken } = require('../config/jwt');
const { errorResponse } = require('../utils/responseHelper');
const User = require('../models/User');

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return errorResponse(res, 'Access denied. No token provided.', 401);
    }

    if (!authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'Invalid token format. Use Bearer <token>', 401);
    }

    const token = authHeader.substring(7);

    if (!token || token.trim() === '') {
      return errorResponse(res, 'Access denied. Empty token provided.', 401);
    }

    // Check expiration first to provide better error message
    if (isTokenExpired(token)) {
      return errorResponse(res, 'Token has expired. Please login again.', 401);
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return errorResponse(res, 'Token has expired. Please login again.', 401);
      }
      if (error.name === 'JsonWebTokenError') {
        return errorResponse(res, 'Invalid token. Please login again.', 401);
      }
      throw error;
    }

    // Validate decoded token has required fields
    if (!decoded || !decoded.id) {
      return errorResponse(res, 'Invalid token structure.', 401);
    }

    // Find user and verify they still exist
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return errorResponse(res, 'User not found. Account may have been deleted.', 401);
    }

    // Check if user account is active (if such field exists)
    if (user.isActive === false) {
      return errorResponse(res, 'Account is deactivated. Please contact support.', 401);
    }

    // Attach user and token info to request
    req.user = user;
    req.token = token;
    req.tokenPayload = decoded;

    next();
  } catch (error) {
    console.error('Authentication error:', error.message);
    return errorResponse(res, 'Authentication failed. Please try again.', 500);
  }
};

/**
 * Optional authentication middleware
 * Attaches user if token is valid, but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);

    if (!token || token.trim() === '' || isTokenExpired(token)) {
      return next();
    }

    try {
      const decoded = verifyToken(token);
      
      if (decoded && decoded.id) {
        const user = await User.findById(decoded.id).select('-password');
        
        if (user && user.isActive !== false) {
          req.user = user;
          req.token = token;
          req.tokenPayload = decoded;
        }
      }
    } catch (error) {
      // Silently ignore token errors for optional auth
    }

    next();
  } catch (error) {
    // Don't fail on optional auth errors
    next();
  }
};

/**
 * Require specific roles middleware
 * @param {...string} roles - Allowed roles
 */
const requireRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required.', 401);
    }

    const userRole = req.user.role || 'user';

    if (!roles.includes(userRole)) {
      return errorResponse(res, 'Insufficient permissions for this action.', 403);
    }

    next();
  };
};

module.exports = {
  authenticate,
  optionalAuth,
  requireRoles
};
