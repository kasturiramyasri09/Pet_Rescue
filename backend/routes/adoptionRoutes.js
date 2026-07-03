import express from "express";
import { auth } from "../middleware/auth.js";
import { adminAuth } from "../middleware/adminAuth.js";
import pool from "../config/db.js";

const router = express.Router();

// USER: Request adoption
router.post("/request", auth, async (req, res) => {
  try {
    const { pet_id, notes } = req.body;
    const [result] = await pool.query(
      "INSERT INTO adoption_requests (user_id, pet_id, notes) VALUES (?, ?, ?)",
      [req.user.user_id, pet_id, notes]
    );
    res.json({ success: true, message: "Adoption request submitted", id: result.insertId });
  } catch (error) {
    console.error('Error in adoption request:', error);
    res.status(500).json({ success: false, message: 'Failed to submit adoption request' });
  }
});

// ADMIN: Get all adoption requests
router.get("", adminAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT ar.*, u.name AS user_name, p.name AS pet_name, 
              u.email AS user_email, u.phone AS user_phone,
              p.species, p.breed, p.age, p.gender
       FROM adoption_requests ar
       JOIN users u ON ar.user_id = u.user_id
       JOIN pets p ON ar.pet_id = p.pet_id
       ORDER BY ar.request_date DESC`
    );
    res.json({ success: true, requests: rows });
  } catch (error) {
    console.error('Error fetching adoption requests:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch adoption requests' });
  }
});

// ADMIN: Accept/Reject adoption
router.put("/:id/status", adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    await pool.query(
      "UPDATE adoption_requests SET status = ? WHERE request_id = ?",
      [status, id]
    );

    if (status === "Approved") {
      await pool.query(
        "UPDATE pets SET status='Adopted' WHERE pet_id = (SELECT pet_id FROM adoption_requests WHERE request_id = ?)",
        [id]
      );
    }

    res.json({ success: true, message: `Adoption request ${status.toLowerCase()}` });
  } catch (error) {
    console.error('Error updating adoption status:', error);
    res.status(500).json({ success: false, message: 'Failed to update adoption status' });
  }
});

export default router;
