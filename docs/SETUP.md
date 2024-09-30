# Simple Auth Gate - Setup Guide

## Prerequisites

- Node.js >= 14.0.0
- npm >= 6.0.0
- A running database (SQLite for development, PostgreSQL for production)

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/simple-auth-gate.git
cd simple-auth-gate
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
# Server
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=sqlite:./data/auth.db

# JWT
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=7d

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

### 4. Initialize the database

```bash
npm run db:migrate
```

### 5. Start the server

**Development mode (with hot reload):**

```bash
npm run dev
```

**Production mode:**

```bash
npm start
```

The server will start at `http://localhost:3000`.

---

## Configuration Options

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | development | Environment mode |
| `PORT` | 3000 | Server port |
| `DATABASE_URL` | sqlite:./data/auth.db | Database connection string |
| `JWT_SECRET` | - | **Required** Secret for JWT signing |
| `JWT_EXPIRES_IN` | 7d | Token expiration time |
| `BCRYPT_ROUNDS` | 12 | Password hashing rounds |
| `RATE_LIMIT_WINDOW_MS` | 60000 | Rate limit window (ms) |
| `RATE_LIMIT_MAX_REQUESTS` | 100 | Max requests per window |

### Database Options

**SQLite (Development):**

```env
DATABASE_URL=sqlite:./data/auth.db
```

**PostgreSQL (Production):**

```env
DATABASE_URL=postgres://user:password@localhost:5432/authdb
```

---

## Project Structure

```
simple-auth-gate/
├── src/
│   ├── config/          # Configuration files
│   │   ├── database.js   # Database connection
│   │   ├── env.js        # Environment variables
│   │   ├── jwt.js        # JWT configuration
│   │   └── security.js   # Security settings
│   │
│   ├── controllers/     # Request handlers
│   │   ├── authController.js
│   │   └── userController.js
│   │
│   ├── middleware/      # Express middleware
│   │   ├── auth.js       # Authentication
│   │   ├── errorHandler.js
│   │   ├── logger.js
│   │   ├── rateLimit.js
│   │   └── requestId.js
│   │
│   ├── models/          # Data models
│   │   └── User.js
│   │
│   ├── routes/          # API routes
│   │   ├── auth.js
│   │   ├── protected.js
│   │   └── user.js
│   │
│   ├── services/        # Business logic
│   │   ├── authService.js
│   │   └── userService.js
│   │
│   ├── utils/           # Utility functions
│   │   ├── asyncHandler.js
│   │   ├── errors.js
│   │   ├── password.js
│   │   ├── responseHelper.js
│   │   └── validation.js
│   │
│   └── index.js         # Application entry point
│
├── docs/                # Documentation
├── .env.example         # Environment template
├── package.json
└── README.md
```

---

## Testing

### Run tests

```bash
npm test
```

### Run tests with coverage

```bash
npm run test:coverage
```

---

## Troubleshooting

### Common Issues

**1. "JWT_SECRET is required"**

Make sure you've set the `JWT_SECRET` in your `.env` file.

**2. Database connection errors**

Verify your `DATABASE_URL` is correct and the database server is running.

**3. Port already in use**

Change the `PORT` in `.env` or stop the process using that port:

```bash
lsof -i :3000
kill -9 <PID>
```

**4. Rate limit during development**

Increase `RATE_LIMIT_MAX_REQUESTS` in your `.env` file.

---

## Security Considerations

1. **Always change `JWT_SECRET`** in production
2. Use HTTPS in production
3. Set appropriate CORS origins
4. Regularly rotate JWT secrets
5. Use strong password requirements
6. Enable rate limiting
7. Keep dependencies updated

---

## Need Help?

- Check the [API Documentation](./API.md)
- Open an issue on GitHub
- Review the source code comments
