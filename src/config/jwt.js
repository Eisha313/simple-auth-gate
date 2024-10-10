const jwt = require('jsonwebtoken');
const { env } = require('./env');

const JWT_SECRET = env.JWT_SECRET;
const JWT_EXPIRES_IN = env.JWT_EXPIRES_IN || '24h';
const JWT_ISSUER = 'simple-auth-gate';
const JWT_AUDIENCE = 'simple-auth-gate-users';

/**
 * Generate a JWT token for a user
 * @param {Object} payload - Token payload
 * @returns {string} JWT token
 */
function generateToken(payload) {
  if (!payload || !payload.userId) {
    throw new Error('Invalid payload: userId is required');
  }

  return jwt.sign(
    {
      userId: payload.userId,
      email: payload.email,
      iat: Math.floor(Date.now() / 1000)
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE
    }
  );
}

/**
 * Verify a JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
function verifyToken(token) {
  if (!token || typeof token !== 'string') {
    throw new Error('Token is required and must be a string');
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      clockTolerance: 30 // Allow 30 seconds of clock skew
    });

    // Additional validation for token expiration
    const now = Math.floor(Date.now() / 1000);
    if (decoded.exp && decoded.exp < now) {
      throw new Error('Token has expired');
    }

    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    }
    if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    }
    if (error.name === 'NotBeforeError') {
      throw new Error('Token not yet valid');
    }
    throw error;
  }
}

/**
 * Decode a token without verification (for debugging)
 * @param {string} token - JWT token
 * @returns {Object|null} Decoded payload or null
 */
function decodeToken(token) {
  try {
    return jwt.decode(token, { complete: true });
  } catch (error) {
    return null;
  }
}

/**
 * Get token expiration time
 * @param {string} token - JWT token
 * @returns {Date|null} Expiration date or null
 */
function getTokenExpiration(token) {
  const decoded = decodeToken(token);
  if (decoded && decoded.payload && decoded.payload.exp) {
    return new Date(decoded.payload.exp * 1000);
  }
  return null;
}

/**
 * Check if token is about to expire (within threshold)
 * @param {string} token - JWT token
 * @param {number} thresholdMinutes - Minutes before expiration to consider "about to expire"
 * @returns {boolean}
 */
function isTokenExpiringSoon(token, thresholdMinutes = 30) {
  const expiration = getTokenExpiration(token);
  if (!expiration) return true;
  
  const thresholdMs = thresholdMinutes * 60 * 1000;
  return (expiration.getTime() - Date.now()) < thresholdMs;
}

module.exports = {
  generateToken,
  verifyToken,
  decodeToken,
  getTokenExpiration,
  isTokenExpiringSoon,
  JWT_SECRET,
  JWT_EXPIRES_IN
};
