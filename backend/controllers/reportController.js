import pool from "../config/db.js";

/* ---------------------------------------------------
   CREATE NEW REPORT (Lost / Found)
---------------------------------------------------- */
export const createReport = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const reporter_id = req.user.user_id;
    const {
      report_type,
      pet_name,
      species,
      breed,
      color,
      age,
      gender,
      title,
      description,
      image_url,
      location,
      report_date,
      contact_name,
      contact_phone,
      contact_email
    } = req.body;

    if (!report_type || !title || !location || !report_date || !contact_name || !contact_phone) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const normalizedType = report_type.toLowerCase();
    if (!["lost", "found"].includes(normalizedType)) {
      return res.status(400).json({ success: false, message: "Invalid report type" });
    }

    const storedType = normalizedType === "lost" ? "Lost" : "Found";

    const [result] = await connection.query(
      `INSERT INTO reports
       (reporter_id, report_type, pet_name, species, breed, color, age, gender,
        title, description, image_url, location, report_date,
        contact_name, contact_phone, contact_email, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        reporter_id,
        storedType,
        pet_name,
        species,
        breed,
        color,
        age,
        gender,
        title,
        description,
        image_url,
        location,
        report_date,
        contact_name,
        contact_phone,
        contact_email,
        "Pending"
      ]
    );

    await connection.commit();
    res.status(201).json({ success: true, report_id: result.insertId });
  } catch (error) {
    await connection.rollback();
    console.error("Error creating report:", error);
    res.status(500).json({ success: false, message: "Failed to create report" });
  } finally {
    connection.release();
  }
};

/* ---------------------------------------------------
   GET ALL REPORTS (ADMIN)
---------------------------------------------------- */
export const getAllReports = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM reports ORDER BY created_at DESC");
    res.json({ success: true, reports: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching reports" });
  }
};

/* ---------------------------------------------------
   GET LOGGED-IN USER REPORTS
---------------------------------------------------- */
export const getMyReports = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM reports WHERE reporter_id = ? ORDER BY created_at DESC",
      [req.user.user_id]
    );
    res.json({ success: true, reports: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: "Could not fetch your reports" });
  }
};

/* ---------------------------------------------------
   GET PENDING REPORTS (ADMIN)
---------------------------------------------------- */
export const getPendingReports = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM reports WHERE status = 'Pending' ORDER BY created_at DESC"
    );
    res.json({ success: true, reports: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching pending reports" });
  }
};

/* ---------------------------------------------------
   GET RESCUE REPORTS (ADMIN, PAGINATED)
---------------------------------------------------- */
export const getRescueReports = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT r.*, u.name AS reporter_name
      FROM reports r
      LEFT JOIN users u ON r.reporter_id = u.user_id
      WHERE r.report_type IN ('Lost', 'Found')
    `;

    const params = [];

    if (status) {
      query += " AND r.status = ?";
      params.push(status);
    }

    query += " ORDER BY r.created_at DESC LIMIT ? OFFSET ?";
    params.push(Number(limit), Number(offset));

    const [rows] = await pool.query(query, params);

    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching rescue reports" });
  }
};

/* ---------------------------------------------------
   UPDATE REPORT STATUS (ADMIN ONLY)
   🔔 USER gets notification (FIX)
---------------------------------------------------- */
export const updateReportStatus = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { reportId } = req.params;
    const { status, admin_notes } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const [reports] = await connection.query(
      "SELECT report_id, reporter_id FROM reports WHERE report_id = ?",
      [reportId]
    );

    if (!reports.length) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    const report = reports[0];
    const now = new Date();

    await connection.query(
      `UPDATE reports
       SET status = ?, updated_at = ?, admin_notes = ?
       WHERE report_id = ?`,
      [status, now, admin_notes, reportId]
    );

    await connection.query(
      `INSERT INTO report_status_history
       (report_id, status, changed_by, notes, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [reportId, status, req.user.user_id, admin_notes || status, now]
    );

    // 🔔 Notify USER only
    await connection.query(
      `INSERT INTO notifications
       (user_id, title, message, type, reference_id, reference_type, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [
        report.reporter_id,
        status === "approved" ? "Report Approved" : "Report Rejected",
        status === "approved"
          ? "Your report has been approved and is now visible."
          : "Your report has been rejected. Please review the details.",
        status === "approved" ? "success" : "error",
        reportId,
        "REPORT"
      ]
    );

    await connection.commit();
    res.json({ success: true, message: `Report ${status} successfully` });
  } catch (error) {
    await connection.rollback();
    console.error("Error updating report status:", error);
    res.status(500).json({ success: false, message: "Failed to update report status" });
  } finally {
    connection.release();
  }
};

/* ---------------------------------------------------
   APPROVE REPORT (ADMIN)
   (kept for compatibility)
---------------------------------------------------- */
export const approveReport = async (req, res) => {
  req.body.status = "approved";
  return updateReportStatus(req, res);
};

/* ---------------------------------------------------
   REJECT REPORT (ADMIN)
   (kept for compatibility)
---------------------------------------------------- */
export const rejectReport = async (req, res) => {
  req.body.status = "rejected";
  return updateReportStatus(req, res);
};

/* ---------------------------------------------------
   GET REPORT DETAILS
---------------------------------------------------- */
export const getReportDetails = async (req, res) => {
  try {
    const { report_id } = req.params;
    const [rows] = await pool.query(
      `SELECT r.*, u.name AS reporter_name
       FROM reports r
       JOIN users u ON r.reporter_id = u.user_id
       WHERE r.report_id = ?`,
      [report_id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching report details" });
  }
};

/* ---------------------------------------------------
   DELETE REPORT
---------------------------------------------------- */
export const deleteReport = async (req, res) => {
  try {
    const { report_id } = req.params;
    await pool.query("DELETE FROM reports WHERE report_id = ?", [report_id]);
    res.json({ success: true, message: "Report deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete report" });
  }
};

/* ---------------------------------------------------
   GET APPROVED REPORTS (PUBLIC)
---------------------------------------------------- */
export const getApprovedReports = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM reports WHERE status = 'Approved' ORDER BY report_date DESC"
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch approved reports" });
  }
};

/* ---------------------------------------------------
   GET REPORT STATUS HISTORY
---------------------------------------------------- */
export const getReportStatusHistory = async (req, res) => {
  try {
    const { report_id } = req.params;
    const [rows] = await pool.query(
      `SELECT h.*, u.name AS changed_by_name
       FROM report_status_history h
       LEFT JOIN users u ON h.changed_by = u.user_id
       WHERE h.report_id = ?
       ORDER BY h.created_at DESC`,
      [report_id]
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch status history" });
  }
};

/* ---------------------------------------------------
   EXPORT DEFAULT (SAFE)
---------------------------------------------------- */
export default {
  createReport,
  getAllReports,
  getMyReports,
  getPendingReports,
  getRescueReports,
  updateReportStatus,
  approveReport,
  rejectReport,
  getReportDetails,
  deleteReport,
  getApprovedReports,
  getReportStatusHistory
};
