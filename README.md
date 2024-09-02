# simple-auth-gate

A minimal full-stack authentication system with JWT-based login and signup functionality. Provides a reusable authentication boilerplate for quickly bootstrapping secure user management in web applications.

## Features

- User registration with email and password validation
- JWT token-based login with secure session handling
- Protected route middleware for authenticated access

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file in the root directory:

```env
PORT=3000
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=24h
```

## Usage

### Start the server

```bash
npm start
```

### Development mode

```bash
npm run dev
```

## API Endpoints

### Register a new user

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "SecurePass123"}'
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

## License

MIT
