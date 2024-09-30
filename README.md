# Simple Auth Gate

A minimal full-stack authentication system with JWT-based login and signup functionality.

[![Node.js](https://img.shields.io/badge/Node.js->=14.0.0-green.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Features

- 🔐 **User Registration** - Email and password validation with secure hashing
- 🎫 **JWT Authentication** - Token-based login with secure session handling
- 🛡️ **Protected Routes** - Middleware for authenticated access control
- ⚡ **Rate Limiting** - Prevent brute force and abuse
- 📝 **Request Logging** - Comprehensive request/response logging
- 🔧 **Error Handling** - Consistent error responses with proper codes

## Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/simple-auth-gate.git
cd simple-auth-gate

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Start development server
npm run dev
```

The API will be available at `http://localhost:3000`.

## Documentation

- [Setup Guide](docs/SETUP.md) - Installation and configuration
- [API Documentation](docs/API.md) - Endpoint reference

## API Overview

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get token |
| POST | `/api/auth/logout` | Logout (invalidate token) |

### User Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/profile` | Get current user |
| PUT | `/api/user/profile` | Update profile |
| PUT | `/api/user/password` | Change password |

### Protected Resources

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/protected` | Access protected resource |

## Example Usage

### Register a new user

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "SecurePass123", "name": "John Doe"}'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "SecurePass123"}'
```

### Access protected route

```bash
curl http://localhost:3000/api/protected \
  -H "Authorization: Bearer <your-jwt-token>"
```

## Project Structure

```
src/
├── config/       # Configuration (database, JWT, security)
├── controllers/  # Request handlers
├── middleware/   # Express middleware
├── models/       # Data models
├── routes/       # API routes
├── services/     # Business logic
├── utils/        # Utility functions
└── index.js      # Entry point
```

## Scripts

```bash
npm start        # Start production server
npm run dev      # Start development server with hot reload
npm test         # Run tests
npm run lint     # Lint code
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NODE_ENV` | Environment (development/production) |
| `PORT` | Server port (default: 3000) |
| `DATABASE_URL` | Database connection string |
| `JWT_SECRET` | Secret for JWT signing |
| `JWT_EXPIRES_IN` | Token expiration (default: 7d) |

See [.env.example](.env.example) for all options.

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Rate limiting on auth endpoints
- Input validation and sanitization
- Secure HTTP headers
- Request ID tracking

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing`)
5. Open a Pull Request

## License

MIT License - see [LICENSE](LICENSE) for details.
