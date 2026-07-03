import pool from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ---------------------------------------------------
// Helper: Generate JWT with correct payload
// ---------------------------------------------------
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },                    // << MUST MATCH auth middleware
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// ---------------------------------------------------
// USER REGISTRATION
// ---------------------------------------------------
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required"
      });
    }

    const [existing] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, 'user')",
      [name, email, hashedPassword, phone || null]
    );

    const token = generateToken(result.insertId, "user");

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: result.insertId,
        name,
        email,
        phone,
        role: "user"
      }
    });

  } catch (error) {
    console.error("User Registration Error:", error);
    res.status(500).json({ success: false, message: "Server error during registration" });
  }
};

// ---------------------------------------------------
// USER LOGIN
// ---------------------------------------------------
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const [users] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const user = users[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken(user.user_id, user.role);

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.user_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (error) {
    console.error("User Login Error:", error);
    res.status(500).json({ success: false, message: "Server error during login" });
  }
};

// ---------------------------------------------------
// ADMIN REGISTRATION (SECRET KEY METHOD)
// ---------------------------------------------------
export const registerAdmin = async (req, res) => {
  try {
    const { name, email, password, phone, admin_secret } = req.body;

    // Validate admin secret
    if (admin_secret !== process.env.ADMIN_SECRET) {
      return res.status(403).json({
        success: false,
        message: "Invalid admin secret key"
      });
    }

    const [existing] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, 'admin')",
      [name, email, hashedPassword, phone || null]
    );

    res.status(201).json({
      success: true,
      message: "Admin created successfully",
      admin: {
        id: result.insertId,
        name,
        email,
        phone,
        role: "admin"
      }
    });

  } catch (error) {
    console.error("Admin Registration Error:", error);
    res.status(500).json({ success: false, message: "Server error during admin registration" });
  }
};

// ---------------------------------------------------
// ADMIN LOGIN
// ---------------------------------------------------
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const [admins] = await pool.query(
      "SELECT * FROM users WHERE email = ? AND (role='admin' OR role='superadmin')",
      [email]
    );

    if (admins.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials or not an admin"
      });
    }

    const admin = admins[0];

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken(admin.user_id, admin.role);

    res.json({
      success: true,
      message: "Admin login successful",
      token,
      admin: {
        id: admin.user_id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });

  } catch (error) {
    console.error("Admin Login Error:", error);
    res.status(500).json({ success: false, message: "Server error during admin login" });
  }
};

// ---------------------------------------------------
// GET LOGGED-IN USER
// ---------------------------------------------------
export const getMe = async (req, res) => {
  try {
    res.json({ success: true, user: req.user });
  } catch (error) {
    console.error("GetMe Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch user" });
  }
};

// Default export
export default {
  registerUser,
  loginUser,
  registerAdmin,
  loginAdmin,
  getMe
};
