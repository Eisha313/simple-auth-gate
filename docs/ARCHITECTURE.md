# Architecture Documentation

This document describes the architecture and design decisions of the Simple Auth Gate application.

## Project Structure

```
simple-auth-gate/
├── src/
│   ├── config/           # Configuration modules
│   │   ├── database.js   # Database connection setup
│   │   ├── env.js        # Environment variable management
│   │   ├── jwt.js        # JWT configuration
│   │   └── security.js   # Security settings
│   │
│   ├── controllers/      # Request handlers
│   │   ├── authController.js
│   │   ├── userController.js
│   │   └── index.js
│   │
│   ├── middleware/       # Express middleware
│   │   ├── auth.js       # JWT authentication
│   │   ├── errorHandler.js
│   │   ├── logger.js
│   │   ├── rateLimit.js
│   │   ├── requestId.js
│   │   └── index.js
│   │
│   ├── models/           # Data models
│   │   ├── User.js
│   │   └── index.js
│   │
│   ├── routes/           # API routes
│   │   ├── auth.js
│   │   ├── protected.js
│   │   ├── user.js
│   │   └── index.js
│   │
│   ├── services/         # Business logic
│   │   ├── authService.js
│   │   ├── userService.js
│   │   └── index.js
│   │
│   ├── utils/            # Utility functions
│   │   ├── asyncHandler.js
│   │   ├── errors.js
│   │   ├── password.js
│   │   ├── responseHelper.js
│   │   ├── validation.js
│   │   └── index.js
│   │
│   └── index.js          # Application entry point
│
├── docs/                 # Documentation
├── .env.example          # Environment template
├── .eslintrc.json        # Linting configuration
├── package.json          # Dependencies
└── README.md             # Project overview
```

## Design Patterns

### Layered Architecture

The application follows a layered architecture pattern:

```
┌─────────────────────────────────────┐
│           Routes Layer              │  <- HTTP routing
├─────────────────────────────────────┤
│         Controllers Layer           │  <- Request/Response handling
├─────────────────────────────────────┤
│          Services Layer             │  <- Business logic
├─────────────────────────────────────┤
│           Models Layer              │  <- Data access
├─────────────────────────────────────┤
│          Database Layer             │  <- Data storage
└─────────────────────────────────────┘
```

### Middleware Pipeline

Requests flow through middleware in order:

```
Request
   │
   v
┌──────────────┐
│  Request ID  │  <- Assign unique ID
└──────┬───────┘
       v
┌──────────────┐
│   Logger     │  <- Log request
└──────┬───────┘
       v
┌──────────────┐
│ Rate Limiter │  <- Check rate limits
└──────┬───────┘
       v
┌──────────────┐
│    Auth      │  <- Verify JWT (if protected)
└──────┬───────┘
       v
┌──────────────┐
│  Controller  │  <- Handle request
└──────┬───────┘
       v
┌──────────────┐
│Error Handler │  <- Catch errors
└──────┬───────┘
       v
   Response
```

## Component Responsibilities

### Config Layer

**Purpose**: Centralize all configuration

| Module | Responsibility |
|--------|---------------|
| `database.js` | Database connection management |
| `env.js` | Environment variable loading |
| `jwt.js` | JWT settings and helpers |
| `security.js` | Security-related constants |

### Controllers Layer

**Purpose**: Handle HTTP requests and responses

```javascript
// Controller pattern
async function login(req, res, next) {
  // 1. Extract input from request
  const { email, password } = req.body;
  
  // 2. Call service layer
  const result = await authService.login(email, password);
  
  // 3. Send response
  return sendSuccess(res, result);
}
```

### Services Layer

**Purpose**: Implement business logic

```javascript
// Service pattern
async function login(email, password) {
  // 1. Validate inputs
  // 2. Find user
  // 3. Verify password
  // 4. Generate token
  // 5. Return result
}
```

### Models Layer

**Purpose**: Define data structures and database operations

```javascript
// Model pattern
class User {
  static async findByEmail(email) { /* ... */ }
  static async create(userData) { /* ... */ }
  static async findById(id) { /* ... */ }
}
```

### Middleware Layer

**Purpose**: Cross-cutting concerns

| Middleware | Function |
|------------|----------|
| `auth.js` | JWT verification |
| `rateLimit.js` | Request throttling |
| `logger.js` | Request logging |
| `errorHandler.js` | Error formatting |
| `requestId.js` | Request tracking |

### Utils Layer

**Purpose**: Reusable utility functions

| Utility | Function |
|---------|----------|
| `password.js` | Hashing and verification |
| `validation.js` | Input validation |
| `errors.js` | Custom error classes |
| `asyncHandler.js` | Async error wrapper |
| `responseHelper.js` | Response formatting |

## Data Flow Examples

### User Registration Flow

```
1. POST /api/auth/register
2. authController.register()
3. authService.register()
   a. Validate input
   b. Check for existing user
   c. Hash password
   d. Create user in database
   e. Generate JWT token
4. Return success response with token
```

### Protected Route Access Flow

```
1. GET /api/protected/dashboard
2. auth middleware
   a. Extract token from header
   b. Verify token signature
   c. Check expiration
   d. Attach user to request
3. protectedController.dashboard()
4. Return protected data
```

## Error Handling Strategy

### Error Types

```javascript
// Custom error hierarchy
AppError (base)
├── ValidationError (400)
├── AuthenticationError (401)
├── NotFoundError (404)
└── RateLimitError (429)
```

### Error Flow

```
Error thrown anywhere
       │
       v
asyncHandler catches
       │
       v
Passed to next()
       │
       v
errorHandler middleware
       │
       v
Formatted JSON response
```

## Testing Strategy

### Unit Tests
- Test services in isolation
- Mock database calls
- Test utility functions

### Integration Tests
- Test API endpoints
- Use test database
- Test middleware chain

### Test Structure

```
tests/
├── unit/
│   ├── services/
│   ├── utils/
│   └── middleware/
└── integration/
    └── routes/
```

## Scalability Considerations

### Horizontal Scaling

- Application is stateless
- JWT tokens don't require server-side sessions
- Database can be externalized

### Performance

- Connection pooling for database
- Rate limiting prevents abuse
- Async/await for non-blocking I/O

## Future Improvements

1. **Refresh Tokens**: Add token refresh mechanism
2. **Email Verification**: Verify user emails
3. **Password Reset**: Self-service password recovery
4. **OAuth Integration**: Social login support
5. **Audit Logging**: Track security events
6. **Redis Cache**: Session/rate limit storage
