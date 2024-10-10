const { verifyToken, isTokenExpiringSoon } = require('../config/jwt');
const { AppError } = require('../utils/errors');
const { sendError } = require('../utils/responseHelper');

/**
 * Authentication middleware
 * Verifies JWT token from Authorization header
 */
function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError('No authorization header provided', 401, 'MISSING_AUTH_HEADER');
    }

    // Support both "Bearer <token>" and just "<token>" formats
    let token;
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    } else if (authHeader.startsWith('bearer ')) {
      // Handle case-insensitive Bearer prefix
      token = authHeader.slice(7);
    } else {
      token = authHeader;
    }

    if (!token || token.trim() === '') {
      throw new AppError('No token provided', 401, 'MISSING_TOKEN');
    }

    // Verify the token
    const decoded = verifyToken(token.trim());

    // Attach user info to request
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      iat: decoded.iat,
      exp: decoded.exp
    };

    // Attach token info for potential refresh
    req.tokenExpiringSoon = isTokenExpiringSoon(token.trim(), 30);

    next();
  } catch (error) {
    // Handle specific JWT errors
    if (error.message === 'Token has expired') {
      return sendError(res, 401, 'Token has expired', 'TOKEN_EXPIRED');
    }
    if (error.message === 'Invalid token') {
      return sendError(res, 401, 'Invalid token', 'INVALID_TOKEN');
    }
    if (error.message === 'Token not yet valid') {
      return sendError(res, 401, 'Token not yet valid', 'TOKEN_NOT_VALID_YET');
    }
    if (error instanceof AppError) {
      return sendError(res, error.statusCode, error.message, error.code);
    }
    
    // Generic authentication error
    return sendError(res, 401, 'Authentication failed', 'AUTH_FAILED');
  }
}

/**
 * Optional authentication middleware
 * Attaches user info if token is present and valid, but doesn't require it
 */
function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      req.user = null;
      return next();
    }

    let token;
    if (authHeader.toLowerCase().startsWith('bearer ')) {
      token = authHeader.slice(7);
    } else {
      token = authHeader;
    }

    if (!token || token.trim() === '') {
      req.user = null;
      return next();
    }

    const decoded = verifyToken(token.trim());
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      iat: decoded.iat,
      exp: decoded.exp
    };
    req.tokenExpiringSoon = isTokenExpiringSoon(token.trim(), 30);
  } catch (error) {
    // For optional auth, just set user to null on any error
    req.user = null;
  }

  next();
}

/**
 * Require specific user ID
 * Must be used after authenticate middleware
 */
function requireUser(paramName = 'userId') {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const requestedUserId = req.params[paramName];
    if (requestedUserId && requestedUserId !== req.user.userId) {
      return sendError(res, 403, 'Access denied', 'FORBIDDEN');
    }

    next();
  };
}

module.exports = {
  authenticate,
  optionalAuth,
  requireUser
};
