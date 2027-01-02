import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";
import { AppError } from "../utils/http.js";
export async function register({ name, email, password }) {
  const [existing] = await pool.execute("SELECT id FROM users WHERE email=?", [email]);
  if (existing.length) throw new AppError("An account with this email already exists.", 409);
  const hash = await bcrypt.hash(password, 12);
  const [r] = await pool.execute("INSERT INTO users(name,email,password_hash) VALUES(?,?,?)", [
    name,
    email,
    hash,
  ]);
  const [s] = await pool.execute(
    "INSERT INTO stores(owner_id,name,currency,timezone) VALUES(?,?,?,?)",
    [r.insertId, `${name.split(" ")[0]}'s Store`, "USD", "UTC"],
  );
  return { id: r.insertId, name, email, storeId: s.insertId };
}
export async function login({ email, password }) {
  const [rows] = await pool.execute("SELECT id,name,email,password_hash FROM users WHERE email=?", [
    email,
  ]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    throw new AppError("Email or password is incorrect.", 401);
  const isDemo =
    String(user.email).toLowerCase() ===
    (process.env.DEMO_EMAIL || "demo@commercepulse.dev").toLowerCase();
  const token = jwt.sign({ id: user.id, email: user.email, isDemo }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
  const [stores] = await pool.execute(
    "SELECT id,name,currency FROM stores WHERE owner_id=? ORDER BY id",
    [user.id],
  );
  return { token, user: { id: user.id, name: user.name, email: user.email, isDemo }, stores };
}
