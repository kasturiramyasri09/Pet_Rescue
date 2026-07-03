import express from 'express';
import pool from '../config/db.js';
import jwt from 'jsonwebtoken';
import { hashPassword, verifyPassword } from '../utils/authUtils.js';
import { adminAuth } from '../middleware/adminAuth.js';
import { getLogs } from '../controllers/logController.js';
import { getPendingReports, approveReport, rejectReport } from '../controllers/reportController.js';

const router = express.Router();

// Debug log to confirm the route file is loaded
console.log('Admin routes module loaded');

// Simple test endpoint without authentication
router.get('/test', (req, res) => {
  console.log('Admin test endpoint hit');
  res.json({ success: true, message: 'Admin routes are working!' });
});

// Test endpoint with authentication
router.get('/test-auth', adminAuth, (req, res) => {
  console.log('Admin test auth endpoint hit');
  res.json({ success: true, message: 'Admin auth routes are working!', user: req.user });
});

/* --------------------------------------------
   ADMIN REGISTER  (stored in USERS table)
--------------------------------------------- */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, adminSecret } = req.body;

    if (!name || !email || !password || !adminSecret) {
      return res.status(400).json({ success: false, message: "All fields required" });
    }

    if (adminSecret !== process.env.ADMIN_SECRET) {
      return res.status(401).json({ success: false, message: "Invalid Admin Secret Key" });
    }

    const [existing] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: "Admin already exists" });
    }

    const hashedPassword = await hashPassword(password);

    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, role, is_admin) VALUES (?, ?, ?, 'admin', 1)",
      [name, email, hashedPassword]
    );

    const token = jwt.sign(
      { id: result.insertId, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      success: true,
      message: "Admin registered",
      token,
      admin: { id: result.insertId, name, email }
    });

  } catch (err) {
    console.error("Admin register error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* --------------------------------------------
   ADMIN LOGIN
--------------------------------------------- */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const [rows] = await pool.query(
      "SELECT * FROM users WHERE email = ? AND role='admin'",
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const admin = rows[0];

    const isMatch = await verifyPassword(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: admin.user_id, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    delete admin.password;

    res.json({
      success: true,
      message: "Admin login successful",
      token,
      admin
    });

  } catch (err) {
    console.error("Admin login error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* --------------------------------------------
   GET ALL USERS
--------------------------------------------- */
router.get('/users', adminAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT user_id, name, email, phone, created_at, role FROM users"
    );
    res.json({ success: true, users: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch users" });
  }
});

/* --------------------------------------------
   DELETE USER
--------------------------------------------- */
router.delete('/users/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const [user] = await pool.query(
      "SELECT * FROM users WHERE user_id = ?",
      [id]
    );

    if (user.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await pool.query("DELETE FROM users WHERE user_id = ?", [id]);

    res.json({ success: true, message: "User deleted" });

  } catch (err) {
    res.status(500).json({ success: false, message: "Delete failed" });
  }
});

/* --------------------------------------------
   REPORT WORKFLOW (ADMIN)
--------------------------------------------- */
// List all pending reports
router.get('/reports/pending', adminAuth, getPendingReports);

// Approve report (Lost/Found logic handled in controller)
router.patch('/reports/:id/approve', adminAuth, approveReport);

// Reject report
router.patch('/reports/:id/reject', adminAuth, rejectReport);

/* --------------------------------------------
   PET MANAGEMENT
--------------------------------------------- */

// GET ALL PETS (FILTERS)
router.get('/pets', adminAuth, async (req, res) => {
  try {
    const { status, species } = req.query;
    let query = "SELECT * FROM pets WHERE 1=1";
    const params = [];

    if (status) {
      query += " AND status = ?";
      params.push(status);  // Available / Adopted / In Process
    }

    if (species) {
      query += " AND species = ?";
      params.push(species);
    }

    const [pets] = await pool.query(query, params);

    res.json({ success: true, pets });

  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch pets" });
  }
});

// ADD PET
router.post('/pets', adminAuth, async (req, res) => {
  try {
    const { name, species, breed, age, gender, description, status, image_url } = req.body;

    if (!name || !species || !gender || !status) {
      return res.status(400).json({
        success: false,
        message: "Required: name, species, gender, status"
      });
    }

    const [result] = await pool.query(
      `INSERT INTO pets 
      (name, species, breed, age, gender, description, status, image_url, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        species,
        breed || null,
        age || null,
        gender,
        description || null,
        status,         // Must match DB enum
        image_url || null,
        req.user.id
      ]
    );

    const [newPet] = await pool.query(
      "SELECT * FROM pets WHERE pet_id = ?",
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Pet added",
      pet: newPet[0]
    });

  } catch (err) {
    console.error("Pet insert error:", err);
    res.status(500).json({ success: false, message: "Failed to add pet" });
  }
});

// UPDATE PET
router.put('/pets/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, species, breed, age, gender, description, status, image_url } = req.body;

    const [exists] = await pool.query(
      "SELECT * FROM pets WHERE pet_id = ?",
      [id]
    );

    if (exists.length === 0) {
      return res.status(404).json({ success: false, message: "Pet not found" });
    }

    await pool.query(
      `UPDATE pets SET
        name = COALESCE(?, name),
        species = COALESCE(?, species),
        breed = COALESCE(?, breed),
        age = COALESCE(?, age),
        gender = COALESCE(?, gender),
        description = COALESCE(?, description),
        status = COALESCE(?, status),
        image_url = COALESCE(?, image_url)
      WHERE pet_id = ?`,
      [
        name,
        species,
        breed,
        age,
        gender,
        description,
        status,
        image_url,
        id
      ]
    );

    const [updated] = await pool.query(
      "SELECT * FROM pets WHERE pet_id = ?",
      [id]
    );

    res.json({ success: true, message: "Pet updated", pet: updated[0] });

  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update pet" });
  }
});

// DELETE PET
router.delete('/pets/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const [exists] = await pool.query(
      "SELECT * FROM pets WHERE pet_id = ?",
      [id]
    );

    if (exists.length === 0) {
      return res.status(404).json({ success: false, message: "Pet not found" });
    }

    await pool.query("DELETE FROM pets WHERE pet_id = ?", [id]);

    res.json({ success: true, message: "Pet deleted" });

  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to delete pet" });
  }
});

/* --------------------------------------------
   ADOPTION REQUESTS
--------------------------------------------- */

router.get('/adoptions', adminAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT * FROM adoption_requests ORDER BY request_date DESC
    `);
    res.json({ success: true, requests: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch requests" });
  }
});

router.put('/adoptions/:id/status', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_notes } = req.body;   // Expected: Pending / Approved / Rejected

    const [reqRow] = await pool.query(
      "SELECT * FROM adoption_requests WHERE request_id = ?",
      [id]
    );

    if (reqRow.length === 0) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    await pool.query(
      `UPDATE adoption_requests
       SET status = ?, admin_notes = ?
       WHERE request_id = ?`,
      [status, admin_notes || null, id]
    );

    // If approved → mark pet as Adopted
    if (status === "Approved") {
      await pool.query(
        "UPDATE pets SET status = 'Adopted' WHERE pet_id = ?",
        [reqRow[0].pet_id]
      );
    }

    res.json({ success: true, message: "Status updated" });

  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update status" });
  }
});

/* --------------------------------------------
   ADMIN RESCUE REPORTS
--------------------------------------------- */

// GET ALL REPORTS
router.get('/reports', adminAuth, async (req, res) => {
  try {
    const [reports] = await pool.query(`
      SELECT 
        r.*, 
        u.name AS reporter_name,
        u.email AS reporter_email
      FROM reports r
      LEFT JOIN users u ON r.reporter_id = u.user_id
      ORDER BY r.created_at DESC
    `);

    res.json({ success: true, data: reports });

  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch reports" });
  }
});

// APPROVE REPORT
router.put('/reports/:id/approve', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { shelter_id } = req.body;

    const [rows] = await pool.query(
      "SELECT * FROM reports WHERE report_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    const report = rows[0];

    if (report.report_type === "Found Pet" && !shelter_id) {
      return res.status(400).json({ success: false, message: "Shelter ID required" });
    }

    if (report.report_type === "Lost Pet") {
      await pool.query(`
        UPDATE reports 
        SET rescue_status='Accepted', status='In Progress'
        WHERE report_id=?
      `, [id]);
    }

    if (report.report_type === "Found Pet") {
      await pool.query(`
        UPDATE reports 
        SET rescue_status='Accepted', status='In Progress', shelter_id=?
        WHERE report_id=?
      `, [shelter_id, id]);
    }

    res.json({ success: true, message: "Report approved" });

  } catch (err) {
    res.status(500).json({ success: false, message: "Approve failed" });
  }
});

// REJECT REPORT
router.put('/reports/:id/reject', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      "SELECT * FROM reports WHERE report_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    await pool.query(`
      UPDATE reports 
      SET rescue_status='Rejected', status='Closed'
      WHERE report_id=?
    `, [id]);

    res.json({ success: true, message: "Report rejected" });

  } catch (err) {
    res.status(500).json({ success: false, message: "Reject failed" });
  }
});

/* --------------------------------------------
   DASHBOARD STATS
--------------------------------------------- */
router.get('/stats', adminAuth, async (req, res) => {
  try {
    // Get total users count (including all roles)
    const [usersCount] = await pool.query("SELECT COUNT(*) as count FROM users");
    
    // Get total pets count
    const [petsCount] = await pool.query("SELECT COUNT(*) as count FROM pets");
    
    // Get total adoption requests
    const [adoptionsCount] = await pool.query("SELECT COUNT(*) as count FROM adoption_requests");
    
    // Get total reports (only Lost and Found types, matching Rescue Reports section)
    const [reportsCount] = await pool.query("SELECT COUNT(*) as count FROM reports WHERE report_type IN ('Lost', 'Found')");
    
    // Get recent adoption requests
    const [recentAdoptions] = await pool.query(`
      SELECT ar.*, u.name as user_name, p.name as pet_name 
      FROM adoption_requests ar
      JOIN users u ON ar.user_id = u.user_id
      JOIN pets p ON ar.pet_id = p.pet_id
      ORDER BY ar.request_date DESC LIMIT 5
    `);

    res.json({
      success: true,
      stats: {
        totalUsers: usersCount[0].count,
        totalPets: petsCount[0].count,
        totalAdoptions: adoptionsCount[0].count,
        totalReports: reportsCount[0].count,
        recentAdoptions: recentAdoptions
      }
    });

  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard statistics' });
  }
});

/* --------------------------------------------
   LOGS
--------------------------------------------- */
router.get('/logs', adminAuth, (req, res, next) => {
  getLogs(req, res).catch(next);
});

export default router;
