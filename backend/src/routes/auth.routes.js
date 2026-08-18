const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// ────────────────────────────────────────────────
// POST /api/auth/register
// ────────────────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const { name, email, username, password } = req.body;

    // Validation
    if (!name || !email || !username || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    // Check duplicates
    const [existing] = await db.execute(
      "SELECT id FROM users WHERE email = ? OR username = ?",
      [email.toLowerCase().trim(), username.toLowerCase().trim()]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: "Email or username already exists." });
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await db.execute(
      "INSERT INTO users (name, email, username, password, role) VALUES (?, ?, ?, ?, ?)",
      [name.trim(), email.toLowerCase().trim(), username.toLowerCase().trim(), hashed, "User"]
    );

    const newUser = {
      id: String(result.insertId),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      username: username.toLowerCase().trim(),
      role: "User",
      createdAt: new Date().toISOString(),
    };

    // Generate token
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.status(201).json({ message: "Registration successful!", user: newUser, token });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Server error during registration." });
  }
});

// ────────────────────────────────────────────────
// POST /api/auth/login
// ────────────────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ message: "Email/username and password are required." });
    }

    const id = identifier.toLowerCase().trim();

    // Find user by email or username
    const [rows] = await db.execute(
      "SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1",
      [id, id]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials. Please try again." });
    }

    const user = rows[0];

    // Compare password
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials. Please try again." });
    }

    const safeUser = {
      id: String(user.id),
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      createdAt: user.created_at,
    };

    // Generate JWT
    const token = jwt.sign(
      { id: safeUser.id, email: safeUser.email, role: safeUser.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.json({ message: `Welcome back, ${safeUser.name}!`, user: safeUser, token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error during login." });
  }
});

// ────────────────────────────────────────────────
// GET /api/auth/me  (verify session)
// ────────────────────────────────────────────────
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT id, name, email, username, role, created_at FROM users WHERE id = ? LIMIT 1",
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: "User not found." });

    const u = rows[0];
    res.json({
      id: String(u.id), name: u.name, email: u.email,
      username: u.username, role: u.role, createdAt: u.created_at,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
});

module.exports = router;
