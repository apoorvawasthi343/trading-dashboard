// services/authService.js — authentication business logic.
// Handles registration (hashing), login (verify + sign JWT) and token
// verification. Errors carry a `.status` so the central error handler formats
// them (see middleware/errorHandler.js).

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');

// Dev-only fallback secret. In production, always set JWT_SECRET in the env.
const JWT_SECRET = process.env.JWT_SECRET || 'dev-insecure-secret-change-me';
const JWT_EXPIRES_IN = '7d';
const BCRYPT_ROUNDS = 10;

const USERNAME_RE = /^[A-Za-z0-9_.-]{3,32}$/;
const MIN_PASSWORD_LEN = 6;

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// Validate inputs, throwing a 400 on bad data. Returns the normalized username.
function validateCredentials(username, password) {
  const name = String(username || '').trim();
  if (!name || !password) {
    throw httpError(400, 'username and password are required');
  }
  if (!USERNAME_RE.test(name)) {
    throw httpError(
      400,
      'username must be 3-32 chars (letters, numbers, _ . -)'
    );
  }
  if (String(password).length < MIN_PASSWORD_LEN) {
    throw httpError(400, `password must be at least ${MIN_PASSWORD_LEN} characters`);
  }
  return name;
}

// Strip the password hash before returning a user to the client.
function publicUser(user) {
  return { id: user.id, username: user.username, createdAt: user.createdAt };
}

function signToken(user) {
  return jwt.sign(
    { sub: user.id, username: user.username },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// Register a new account. Rejects duplicate usernames with a 409.
async function register(username, password) {
  const name = validateCredentials(username, password);
  if (userModel.findByUsername(name)) {
    throw httpError(409, 'username is already taken');
  }
  const passwordHash = await bcrypt.hash(String(password), BCRYPT_ROUNDS);
  const user = userModel.create(name, passwordHash, new Date().toISOString());
  return { token: signToken(user), user: publicUser(user) };
}

// Log in an existing account. Uses a generic 401 to avoid leaking which of the
// username/password was wrong.
async function login(username, password) {
  const name = String(username || '').trim();
  if (!name || !password) {
    throw httpError(400, 'username and password are required');
  }
  const user = userModel.findByUsername(name);
  const ok = user && (await bcrypt.compare(String(password), user.passwordHash));
  if (!ok) {
    throw httpError(401, 'invalid username or password');
  }
  return { token: signToken(user), user: publicUser(user) };
}

// Verify a JWT and return its decoded payload. Throws a 401 on any failure.
function verifyToken(token) {
  if (!token) throw httpError(401, 'missing authentication token');
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    throw httpError(401, 'invalid or expired token');
  }
}

module.exports = { register, login, verifyToken, publicUser };
