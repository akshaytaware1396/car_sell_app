const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../config/db");
const { authenticateToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// All user routes require authentication
router.use(authenticateToken);

// ────────────────────────────────────────────────
// GET /api/users  (Admin only — list all users)
// ────────────────────────────────────────────────
router.get("/", requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT id, name, email, username, role, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(rows.map((u) => ({
      id: String(u.id), name: u.name, email: u.email,
      username: u.username, role: u.role, createdAt: u.created_at,
    })));
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
});

// ────────────────────────────────────────────────
// GET /api/users/:id
// ────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    // Users can only view their own profile (admins can view any)
    if (req.user.id !== req.params.id && req.user.role !== "Admin") {
      return res.status(403).json({ message: "Forbidden." });
    }
    const [rows] = await db.execute(
      "SELECT id, name, email, username, role, created_at FROM users WHERE id = ? LIMIT 1",
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: "User not found." });
    const u = rows[0];
    res.json({ id: String(u.id), name: u.name, email: u.email, username: u.username, role: u.role, createdAt: u.created_at });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
});

// ────────────────────────────────────────────────
// PUT /api/users/:id  (update profile)
// ────────────────────────────────────────────────
router.put("/:id", async (req, res) => {
  try {
    if (req.user.id !== req.params.id && req.user.role !== "Admin") {
      return res.status(403).json({ message: "Forbidden." });
    }

    const { name, email, username } = req.body;
    if (!name || !email || !username) {
      return res.status(400).json({ message: "Name, email, and username are required." });
    }

    // Check duplicates (excluding self)
    const [dup] = await db.execute(
      "SELECT id FROM users WHERE (email = ? OR username = ?) AND id != ?",
      [email.toLowerCase().trim(), username.toLowerCase().trim(), req.params.id]
    );
    if (dup.length > 0) {
      return res.status(409).json({ message: "Email or username already taken." });
    }

    await db.execute(
      "UPDATE users SET name = ?, email = ?, username = ? WHERE id = ?",
      [name.trim(), email.toLowerCase().trim(), username.toLowerCase().trim(), req.params.id]
    );

    const [rows] = await db.execute(
      "SELECT id, name, email, username, role, created_at FROM users WHERE id = ? LIMIT 1",
      [req.params.id]
    );
    const u = rows[0];
    res.json({ id: String(u.id), name: u.name, email: u.email, username: u.username, role: u.role, createdAt: u.created_at });
  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ message: "Server error." });
  }
});

// ────────────────────────────────────────────────
// PATCH /api/users/:id/password  (change password)
// ────────────────────────────────────────────────
router.patch("/:id/password", async (req, res) => {
  try {
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ message: "Forbidden." });
    }

    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: "Old and new password are required." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters." });
    }

    const [rows] = await db.execute("SELECT password FROM users WHERE id = ? LIMIT 1", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "User not found." });

    const valid = await bcrypt.compare(oldPassword, rows[0].password);
    if (!valid) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await db.execute("UPDATE users SET password = ? WHERE id = ?", [hashed, req.params.id]);

    res.json({ message: "Password updated successfully." });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
});

// ────────────────────────────────────────────────
// DELETE /api/users/:id  (Admin only)
// ────────────────────────────────────────────────
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    await db.execute("DELETE FROM users WHERE id = ?", [req.params.id]);
    res.json({ message: "User deleted." });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
});

module.exports = router;
