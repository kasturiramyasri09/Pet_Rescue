import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export const adminAuth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authorization token missing",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Token contains { id, role }
    const adminId = decoded.id;

    // Check user exists and is an admin
    const [rows] = await pool.query(
      "SELECT user_id as id, name, email, role FROM users WHERE user_id = ? AND role = 'admin'",
      [adminId]
    );
    
    // Set user in request object for consistency
    if (rows.length > 0) {
      req.user = rows[0];
    }

    if (!rows.length) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
    }

    req.admin = rows[0];
    next();
  } catch (error) {
    console.error("Admin Auth Error:", error);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
