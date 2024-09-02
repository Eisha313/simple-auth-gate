const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

// In-memory user store (replace with database in production)
const users = new Map();

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password requirements: min 8 chars, at least one letter and one number
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/;

/**
 * Validate user registration input
 */
function validateRegistration(email, password) {
	const errors = [];

	if (!email || !EMAIL_REGEX.test(email)) {
		errors.push('Valid email is required');
	}

	if (!password || !PASSWORD_REGEX.test(password)) {
		errors.push('Password must be at least 8 characters with at least one letter and one number');
	}

	return errors;
}

/**
 * Generate JWT token for user
 */
function generateToken(user) {
	return jwt.sign(
		{ id: user.id, email: user.email },
		process.env.JWT_SECRET || 'default-secret-change-me',
		{ expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
	);
}

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', async (req, res) => {
	try {
		const { email, password } = req.body;

		// Validate input
		const errors = validateRegistration(email, password);
		if (errors.length > 0) {
			return res.status(400).json({ errors });
		}

		// Check if user already exists
		const normalizedEmail = email.toLowerCase();
		if (users.has(normalizedEmail)) {
			return res.status(409).json({ error: 'User already exists' });
		}

		// Hash password
		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash(password, salt);

		// Create user
		const user = {
			id: Date.now().toString(),
			email: normalizedEmail,
			password: hashedPassword,
			createdAt: new Date().toISOString()
		};

		users.set(normalizedEmail, user);

		// Generate token
		const token = generateToken(user);

		res.status(201).json({
			message: 'User registered successfully',
			token,
			user: { id: user.id, email: user.email }
		});
	} catch (error) {
		console.error('Registration error:', error);
		res.status(500).json({ error: 'Registration failed' });
	}
});

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 */
router.post('/login', async (req, res) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({ error: 'Email and password are required' });
		}

		// Find user
		const normalizedEmail = email.toLowerCase();
		const user = users.get(normalizedEmail);

		if (!user) {
			return res.status(401).json({ error: 'Invalid credentials' });
		}

		// Verify password
		const isValidPassword = await bcrypt.compare(password, user.password);
		if (!isValidPassword) {
			return res.status(401).json({ error: 'Invalid credentials' });
		}

		// Generate token
		const token = generateToken(user);

		res.json({
			message: 'Login successful',
			token,
			user: { id: user.id, email: user.email }
		});
	} catch (error) {
		console.error('Login error:', error);
		res.status(500).json({ error: 'Login failed' });
	}
});

module.exports = router;
