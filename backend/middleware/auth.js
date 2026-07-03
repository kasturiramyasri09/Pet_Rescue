import jwt from "jsonwebtoken";
import pool from "../config/db.js";

// -------- USER AUTH ----------
export const auth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const secret = process.env.JWT_SECRET || "your-secret-key";
    const decoded = jwt.verify(token, secret);
    const userId = decoded.userId ?? decoded.id ?? decoded.user_id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Invalid token payload" });
    }

    const [rows] = await pool.query(
      "SELECT * FROM users WHERE user_id = ?",
      [userId]
    );

    if (!rows.length) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    const user = rows[0];
    req.userId = user.user_id;
    req.user = { ...user, userId: user.user_id }; // include camelCase alias for compatibility
    next();
  } catch (error) {
    console.error("AUTH ERROR:", error);
    return res.status(401).json({ success: false, message: "Token is not valid" });
  }
};

// -------- ADMIN AUTH ----------
export const adminAuth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const secret = process.env.JWT_SECRET || "your-secret-key";
    const decoded = jwt.verify(token, secret);
    const id = decoded.id ?? decoded.userId ?? decoded.user_id;
    const role = decoded.role;

    if (!id) {
      return res.status(401).json({ success: false, message: "Invalid token payload" });
    }

    // Only allow users with role 'admin'
    const [rows] = await pool.query(
      "SELECT * FROM users WHERE user_id = ? AND role = 'admin'",
      [id]
    );

    if (!rows.length) {
      return res.status(403).json({ success: false, message: "Admin access only" });
    }

    req.admin = rows[0];  // full admin row
    next();
  } catch (error) {
    console.error("ADMIN AUTH ERROR:", error);
    return res.status(401).json({ success: false, message: "Token is not valid" });
  }
};
