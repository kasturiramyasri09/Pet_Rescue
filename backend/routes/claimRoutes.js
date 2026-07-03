import express from "express";
import { auth } from "../middleware/auth.js";
import { isAdmin } from "../middleware/isAdmin.js";
import {
  submitClaimRequest,
  getClaimRequests,
  getClaimDetailsById,
  approveClaim,
   rejectClaim 
} from "../controllers/claimController.js";

const router = express.Router();

// User submits claim request
router.post("/", auth, submitClaimRequest);

// Admin views all claim requests
router.get("/", auth, isAdmin, getClaimRequests);

// Admin views single claim details (View modal)
router.get("/:claimId", auth, isAdmin, getClaimDetailsById);

router.post('/:id/approve', auth, isAdmin, approveClaim);
// Reject claim (admin)
router.post("/:id/reject", auth, isAdmin, rejectClaim);


export default router;
