const jwt = require('jsonwebtoken');

/**
 * Middleware to authenticate JWT tokens
 * Extracts token from Authorization header and verifies it
 * Adds decoded user data to req.user on success
 */
function authenticateToken(req, res, next) {
	const authHeader = req.headers['authorization'];
	const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

	if (!token) {
		return res.status(401).json({ error: 'Access token required' });
	}

	try {
		const decoded = jwt.verify(
			token,
			process.env.JWT_SECRET || 'default-secret-change-me'
		);
		req.user = decoded;
		next();
	} catch (error) {
		if (error.name === 'TokenExpiredError') {
			return res.status(401).json({ error: 'Token expired' });
		}
		if (error.name === 'JsonWebTokenError') {
			return res.status(403).json({ error: 'Invalid token' });
		}
		return res.status(403).json({ error: 'Token verification failed' });
	}
}

/**
 * Optional authentication middleware
 * Attaches user to request if valid token present, but doesn't block access
 */
function optionalAuth(req, res, next) {
	const authHeader = req.headers['authorization'];
	const token = authHeader && authHeader.split(' ')[1];

	if (!token) {
		return next();
	}

	try {
		const decoded = jwt.verify(
			token,
			process.env.JWT_SECRET || 'default-secret-change-me'
		);
		req.user = decoded;
	} catch (error) {
		// Token invalid, but we don't block access
		req.user = null;
	}

	next();
}

module.exports = {
	authenticateToken,
	optionalAuth
};
