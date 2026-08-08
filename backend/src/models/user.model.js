// models/user.model.js — data access for the users table.
// Prepared statements are compiled once and reused. Rows are mapped from the
// DB's snake_case columns to the camelCase shape the rest of the app uses.

const db = require('../db/database');

const insertUser = db.prepare(
  'INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)'
);
const selectByUsername = db.prepare(
  'SELECT id, username, password_hash, created_at FROM users WHERE username = ?'
);
const selectById = db.prepare(
  'SELECT id, username, password_hash, created_at FROM users WHERE id = ?'
);

function toUser(row) {
  return {
    id: row.id,
    username: row.username,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}

// Insert a new user and return it (including the generated id).
function create(username, passwordHash, createdAt) {
  const result = insertUser.run(username, passwordHash, createdAt);
  return findById(Number(result.lastInsertRowid));
}

// One user (or null) by username.
function findByUsername(username) {
  const row = selectByUsername.get(username);
  return row ? toUser(row) : null;
}

// One user (or null) by id.
function findById(id) {
  const row = selectById.get(id);
  return row ? toUser(row) : null;
}

module.exports = { create, findByUsername, findById };
