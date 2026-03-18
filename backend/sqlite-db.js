const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
require("dotenv").config();

const configuredPath = process.env.SQLITE_DB_PATH
  ? path.resolve(__dirname, process.env.SQLITE_DB_PATH)
  : null;
const DB_FILE_PATH =
  configuredPath || path.join(__dirname, "data", "task-generator.sqlite");

const dataDir = path.dirname(DB_FILE_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(DB_FILE_PATH);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(error) {
      if (error) {
        reject(error);
        return;
      }
      resolve({ changes: this.changes, lastID: this.lastID });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(row || null);
    });
  });
}

async function initializeDb() {
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      googleId TEXT NOT NULL UNIQUE,
      email TEXT,
      accessToken TEXT,
      refreshToken TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
}

async function upsertUserByGoogleProfile({
  googleId,
  email,
  accessToken,
  refreshToken,
}) {
  await run(
    `
      INSERT INTO users (googleId, email, accessToken, refreshToken, updatedAt)
      VALUES (?, ?, ?, ?, datetime('now'))
      ON CONFLICT(googleId)
      DO UPDATE SET
        email = excluded.email,
        accessToken = excluded.accessToken,
        refreshToken = excluded.refreshToken,
        updatedAt = datetime('now')
    `,
    [googleId, email, accessToken, refreshToken],
  );

  return get(
    `
      SELECT id, googleId, email, accessToken, refreshToken, createdAt, updatedAt
      FROM users
      WHERE googleId = ?
    `,
    [googleId],
  );
}

async function getUserById(id) {
  return get(
    `
      SELECT id, googleId, email, accessToken, refreshToken, createdAt, updatedAt
      FROM users
      WHERE id = ?
    `,
    [id],
  );
}

module.exports = {
  DB_FILE_PATH,
  initializeDb,
  getUserById,
  upsertUserByGoogleProfile,
};
