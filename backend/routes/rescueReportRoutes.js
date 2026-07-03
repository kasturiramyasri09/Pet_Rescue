import express from 'express';
import { adminAuth, auth } from '../middleware/auth.js';

import {
  createReport,
  getAllReports,
  getMyReports,
  getRescueReports,
  updateReportStatus
} from '../controllers/reportController.js';

const router = express.Router();

// Log all incoming requests
router.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  next();
});

// Test route
router.get('/test', (req, res) => {
  console.log('Test endpoint hit');
  res.json({ 
    success: true, 
    message: 'Rescue reports endpoint is working',
    timestamp: new Date().toISOString()
  });
});

// Submit a new rescue report (authenticated users)
router.post('/', auth, (req, res, next) => {
  console.log('Creating new report with data:', req.body);
  createReport(req, res).catch(next);
});

// Get all rescue reports (public access to approved reports, admin sees all)
router.get('/', (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    // Admin can see all reports
    return getRescueReports(req, res, next);
  } else {
    // Public can only see approved reports
    req.query.status = 'approved';
    return getRescueReports(req, res, next);
  }
});

// Update report status (admin only)
router.patch('/:reportId/status', adminAuth, updateReportStatus);

export default router;
