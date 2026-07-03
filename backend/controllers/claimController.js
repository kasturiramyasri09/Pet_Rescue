import pool from "../config/db.js";

/* =====================================================
   SUBMIT CHAT REQUEST (USER)
   ===================================================== */
export const submitClaimRequest = async (req, res) => {
  const { report_id, claim_type, claimant_notes } = req.body;
  const claimant_id = req.user.user_id;

  if (!report_id || !claim_type) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields"
    });
  }

  if (!["LOST", "FOUND"].includes(claim_type)) {
    return res.status(400).json({
      success: false,
      message: "Invalid claim type"
    });
  }

  try {
    // 1. Prevent duplicate pending request
    const [existing] = await pool.execute(
      `SELECT claim_id FROM claim_requests
       WHERE report_id = ? AND claimant_id = ? AND status = 'PENDING'`,
      [report_id, claimant_id]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "You already submitted a request for this pet"
      });
    }

    // 2. Insert claim request
    const [result] = await pool.execute(
      `INSERT INTO claim_requests
       (report_id, claimant_id, claim_type, claimant_notes)
       VALUES (?, ?, ?, ?)`,
      [report_id, claimant_id, claim_type, claimant_notes || null]
    );

    // 3. Notify admin (simple notification)
    const [admins] = await pool.execute(
      `SELECT user_id FROM users WHERE role = 'admin'`
    );

    for (const admin of admins) {
      await pool.execute(
        `INSERT INTO notifications
         (user_id, title, message, type, reference_id, reference_type)
         VALUES (?, ?, ?, 'info', ?, 'CLAIM_REQUEST')`,
        [
          admin.user_id,
          "New Chat Request",
          "A new pet claim request has been submitted",
          result.insertId
        ]
      );
    }

    return res.status(201).json({
      success: true,
      message: "Request submitted successfully",
      claim_id: result.insertId
    });

  } catch (error) {
    console.error("Submit Claim Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to submit request"
    });
  }
};


/* =====================================================
   GET CHAT REQUESTS (ADMIN)
   ===================================================== */
export const getClaimRequests = async (req, res) => {
  const { status = "PENDING" } = req.query;

  try {
    const [claims] = await pool.execute(
      `SELECT
         c.claim_id,
         c.report_id,
         c.claim_type,
         c.status,
         c.claimant_notes,
         c.created_at,
         u.name AS claimant_name,
         r.title AS report_title,
         r.report_type
       FROM claim_requests c
       JOIN users u ON c.claimant_id = u.user_id
       JOIN reports r ON c.report_id = r.report_id
       WHERE c.status = ?
       ORDER BY c.created_at DESC`,
      [status]
    );

    return res.json({
      success: true,
      claims
    });

  } catch (error) {
    console.error("Get Claims Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch chat requests"
    });
  }
};


/* =====================================================
   GET CLAIM DETAILS BY ID (ADMIN)
   ===================================================== */
export const getClaimDetailsById = async (req, res) => {
  const { claimId } = req.params;

  try {
    const [rows] = await pool.execute(
      `
      SELECT
        c.claim_id,
        c.claim_type,
        c.status,
        c.claimant_notes,
        c.created_at,

        -- Claimant details
        u.name AS claimant_name,
        u.email AS claimant_email,
        u.phone AS claimant_phone,

        -- Report details
        r.report_id,
        r.report_type,
        r.pet_type,
        r.pet_name,
        r.species,
        r.breed,
        r.color,
        r.age,
        r.gender,
        r.title,
        r.description,
        r.image_url,
        r.location,

        -- Reporter details
        ru.name AS reporter_name,
        ru.email AS reporter_email,
        ru.phone AS reporter_phone

      FROM claim_requests c
      JOIN users u ON c.claimant_id = u.user_id
      JOIN reports r ON c.report_id = r.report_id
      LEFT JOIN users ru ON r.reporter_id = ru.user_id
      WHERE c.claim_id = ?
      `,
      [claimId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Claim not found"
      });
    }

    return res.json({
      success: true,
      data: rows[0]
    });

  } catch (error) {
    console.error("Get Claim Details Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch claim details"
    });
  }
};

export const approveClaim = async (req, res) => {
  const { id } = req.params;
  const adminId = req.user.user_id;

  try {
    // 1. Get claim
    const [claims] = await pool.execute(
      `SELECT * FROM claim_requests WHERE claim_id = ? AND status = 'PENDING'`,
      [id]
    );

    if (!claims.length) {
      return res.status(404).json({ success: false, message: 'Claim not found' });
    }

    const claim = claims[0];

    // 2. Update claim
    await pool.execute(
      `UPDATE claim_requests 
       SET status='APPROVED', reviewed_by=? 
       WHERE claim_id=?`,
      [adminId, id]
    );

    // 3. Create chat room
    const [roomResult] = await pool.execute(
      `INSERT INTO chat_rooms (created_by, claim_id) VALUES (?, ?)`,
      [adminId, id]
    );
    const roomId = roomResult.insertId;

    // 4. Add participants
    await pool.execute(
      `INSERT INTO chat_participants (room_id, user_id) VALUES (?, ?)`,
      [roomId, claim.claimant_id]
    );
    await pool.execute(
      `INSERT INTO chat_participants (room_id, user_id) VALUES (?, ?)`,
      [roomId, adminId]
    );

    // 5. Notify claimant
    await pool.execute(
  `INSERT INTO notifications
   (user_id, title, message, type, reference_id, reference_type)
   VALUES (?, ?, ?, 'info', ?, 'CHAT')`,
  [
    claim.claimant_id,
    'Chat Started',
    'Your request has been approved. Chat is now available.',
    roomId
  ]
);


    res.json({
      success: true,
      message: 'Claim approved & chat created',
      chat_room_id: roomId
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Approve failed' });
  }
};

/* =====================================================
   REJECT CLAIM REQUEST (ADMIN)
   ===================================================== */
export const rejectClaim = async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const admin_id = req.user.user_id;

  if (!reason || !reason.trim()) {
    return res.status(400).json({
      success: false,
      message: "Rejection reason is required"
    });
  }

  try {
    // 1. Check claim exists & is pending
    const [claims] = await pool.execute(
      `SELECT claim_id, claimant_id FROM claim_requests 
       WHERE claim_id = ? AND status = 'PENDING'`,
      [id]
    );

    if (claims.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Claim not found or already processed"
      });
    }

    const claimant_id = claims[0].claimant_id;

    // 2. Update claim as REJECTED
    await pool.execute(
      `UPDATE claim_requests
       SET status = 'REJECTED',
           reviewed_by = ?,
           admin_notes = ?
       WHERE claim_id = ?`,
      [admin_id, reason, id]
    );

    // 3. Notify claimant
    await pool.execute(
      `INSERT INTO notifications
       (user_id, title, message, type, reference_id, reference_type)
       VALUES (?, ?, ?, 'info', ?, 'CLAIM_REQUEST')`,
      [
        claimant_id,
        "Claim Rejected",
        `Your claim was rejected. Reason: ${reason}`,
        id
      ]
    );

    return res.json({
      success: true,
      message: "Claim rejected successfully"
    });

  } catch (error) {
    console.error("Reject Claim Error:", error);
    return res.status(500).json({
      success: false,
      message: "Reject failed"
    });
  }
};
