import express from "express";
import { auth } from "../middleware/auth.js";
import { isAdmin } from "../middleware/isAdmin.js";
import {
  createReport,
  getAllReports,
  getMyReports,
  getRescueReports,
  updateReportStatus,
  getPendingReports,
  approveReport,
  rejectReport,
  getReportDetails,
  deleteReport,
  getApprovedReports,
  getReportStatusHistory
} from "../controllers/reportController.js";

const router = express.Router();

// --------------------------------------------
// CREATE REPORT
// --------------------------------------------
router.post("/", auth, createReport);

// --------------------------------------------
// GET PENDING REPORTS (ADMIN ONLY)
// --------------------------------------------
router.get("/pending", auth, isAdmin, getPendingReports);

// --------------------------------------------
// GET APPROVED REPORTS (PUBLIC)
// --------------------------------------------
router.get("/approved", getApprovedReports);

// --------------------------------------------
// GET RESCUE REPORTS (ADMIN ONLY)
// --------------------------------------------
router.get("/rescue-reports", auth, isAdmin, getRescueReports);

// --------------------------------------------
// GET MY REPORTS
// --------------------------------------------
router.get("/my-reports", auth, getMyReports);
router.get("/my", auth, getMyReports);

// --------------------------------------------
// GET REPORT DETAILS
// --------------------------------------------
router.get("/:report_id", auth, getReportDetails);

// --------------------------------------------
// GET REPORT STATUS HISTORY
// --------------------------------------------
router.get("/:report_id/status-history", auth, getReportStatusHistory);

// --------------------------------------------
// UPDATE REPORT STATUS (ADMIN ONLY)
// --------------------------------------------
router.patch("/:report_id/status", auth, isAdmin, updateReportStatus);

// --------------------------------------------
// ADMIN: PENDING REPORTS
// --------------------------------------------
router.get("/pending-reports", auth, isAdmin, getPendingReports);

// --------------------------------------------
// ADMIN: APPROVE/REJECT REPORT
// --------------------------------------------
router.post("/:id/approve", auth, isAdmin, approveReport);
router.post("/:id/reject", auth, isAdmin, rejectReport);

// --------------------------------------------
// DELETE REPORT (Owner or Admin)
// --------------------------------------------
router.delete("/:report_id", auth, deleteReport);

export default router;
