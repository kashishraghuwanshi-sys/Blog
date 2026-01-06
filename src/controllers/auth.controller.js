import pool from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

// User / Admin Signup
export const signup = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    const existing = await pool.query("SELECT * FROM users WHERE username=$1", [username]);
    if (existing.rows.length > 0) return res.status(400).json({ ok: false, message: "Username exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      "INSERT INTO users (username, password, role) VALUES ($1,$2,$3) RETURNING id, username, role",
      [username, hashedPassword, role || "user"]
    );

    res.json({ ok: true, user: result.rows[0],message: "register successfully"});
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const result = await pool.query("SELECT * FROM users WHERE username=$1", [username]);
    const user = result.rows[0];
    if (!user) return res.status(400).json({ ok: false, message: "Invalid username or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ ok: false, message: "Invalid username or password" });

    const accessToken = jwt.sign({ id: user.id, username, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRY });
    const refreshToken = jwt.sign({ id: user.id, username, role: user.role }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRY });

    res.cookie("accessToken", accessToken, { httpOnly: true, sameSite: "lax" });
    res.cookie("refreshToken", refreshToken, { httpOnly: true, sameSite: "lax" });

    res.json({ ok: true, user: { id: user.id, username, role: user.role } });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
};

// Refresh token
export const refreshToken = (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) return res.status(401).json({ ok: false, message: "No refresh token" });

  jwt.verify(token, process.env.JWT_REFRESH_SECRET, (err, user) => {
    if (err) return res.status(403).json({ ok: false, message: "Invalid refresh token" });

    const accessToken = jwt.sign({ id: user.id, username: user.username, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRY });
    res.cookie("accessToken", accessToken, { httpOnly: true, sameSite: "lax" });

    res.json({ ok: true, message: "Access token refreshed" });
  });
};

// Logout
export const logout = (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.json({ ok: true, message: "Logged out" });
};
