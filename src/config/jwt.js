const jwt = require('jsonwebtoken');
const { env } = require('./env');

const JWT_SECRET = env.JWT_SECRET;
const JWT_EXPIRES_IN = env.JWT_EXPIRES_IN || '24h';
const JWT_REFRESH_EXPIRES_IN = env.JWT_REFRESH_EXPIRES_IN || '7d';

/**
 * Generate JWT access token
 * @param {Object} payload - Token payload
 * @returns {string} JWT token
 */
function generateToken(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid payload for token generation');
  }
  
  // Ensure payload doesn't contain sensitive data
  const safePayload = {
    userId: payload.userId,
    email: payload.email,
    role: payload.role || 'user'
  };
  
  return jwt.sign(safePayload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
    issuer: 'simple-auth-gate',
    audience: 'simple-auth-gate-users'
  });
}

/**
 * Generate refresh token
 * @param {Object} payload - Token payload
 * @returns {string} Refresh token
 */
function generateRefreshToken(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid payload for refresh token generation');
  }
  
  return jwt.sign(
    { userId: payload.userId, type: 'refresh' },
    JWT_SECRET,
    {
      expiresIn: JWT_REFRESH_EXPIRES_IN,
      issuer: 'simple-auth-gate',
      audience: 'simple-auth-gate-users'
    }
  );
}

/**
 * Verify JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
function verifyToken(token) {
  if (!token || typeof token !== 'string') {
    throw new Error('Token must be a non-empty string');
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'simple-auth-gate',
      audience: 'simple-auth-gate-users',
      clockTolerance: 30 // Allow 30 seconds clock skew
    });
    
    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      const expiredError = new Error('Token has expired');
      expiredError.code = 'TOKEN_EXPIRED';
      expiredError.expiredAt = error.expiredAt;
      throw expiredError;
    }
    if (error.name === 'JsonWebTokenError') {
      const invalidError = new Error('Invalid token');
      invalidError.code = 'TOKEN_INVALID';
      throw invalidError;
    }
    if (error.name === 'NotBeforeError') {
      const notActiveError = new Error('Token not yet active');
      notActiveError.code = 'TOKEN_NOT_ACTIVE';
      throw notActiveError;
    }
    throw error;
  }
}

/**
 * Decode token without verification (for debugging)
 * @param {string} token - JWT token
 * @returns {Object|null} Decoded payload or null
 */
function decodeToken(token) {
  if (!token || typeof token !== 'string') {
    return null;
  }
  
  try {
    return jwt.decode(token, { complete: true });
  } catch {
    return null;
  }
}

/**
 * Check if token is close to expiration
 * @param {string} token - JWT token
 * @param {number} thresholdSeconds - Threshold in seconds (default: 5 minutes)
 * @returns {boolean} True if token expires within threshold
 */
function isTokenExpiringSoon(token, thresholdSeconds = 300) {
  if (!token || typeof token !== 'string') {
    return true;
  }
  
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) {
      return true;
    }
    
    const now = Math.floor(Date.now() / 1000);
    const timeUntilExpiry = decoded.exp - now;
    
    return timeUntilExpiry <= thresholdSeconds;
  } catch {
    return true;
  }
}

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
  decodeToken,
  isTokenExpiringSoon,
  JWT_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN
};
