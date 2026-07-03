import express from "express";
import authController from "../controllers/authController.js";
import { auth, adminAuth } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/register", authController.registerUser);
router.post("/login", authController.loginUser);

// Admin login (public)
router.post("/admin/login", authController.loginAdmin);

// Admin registration using SECRET KEY (public)
router.post("/admin/register", authController.registerAdmin);

// Get logged in user
router.get("/me", auth, authController.getMe);

export default router;
