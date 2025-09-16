// models/User.js
import { pool } from "../db.js";

async function findUserByEmail(email) {
  const res = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  return res.rows[0];
}

async function createUser(email, hashedPassword) {
  await pool.query("INSERT INTO users (email, password) VALUES ($1, $2)", [email, hashedPassword]);
}

export { findUserByEmail, createUser };

