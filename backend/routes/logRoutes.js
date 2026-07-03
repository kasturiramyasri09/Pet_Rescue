import express from 'express';
import { adminAuth } from '../middleware/adminAuth.js';
import pool from '../config/db.js';

const router = express.Router();

// Test endpoint to check if logs table exists and its structure
router.get('/test', adminAuth, async (req, res) => {
  try {
    // Check if logs table exists
    const [tables] = await pool.query(
      "SHOW TABLES LIKE 'logs'"
    );
    
    if (tables.length === 0) {
      return res.json({
        success: false,
        message: 'Logs table does not exist in the database',
        tables: await pool.query('SHOW TABLES')
      });
    }
    
    // Get table structure
    const [columns] = await pool.query('DESCRIBE logs');
    
    // Check if there are any logs
    const [count] = await pool.query('SELECT COUNT(*) as count FROM logs');
    
    res.json({
      success: true,
      tableExists: true,
      tableStructure: columns,
      logCount: count[0].count,
      sampleData: count[0].count > 0 ? await pool.query('SELECT * FROM logs LIMIT 5') : 'No logs found'
    });
  } catch (error) {
    console.error('Error testing logs table:', error);
    res.status(500).json({
      success: false,
      message: 'Error testing logs table',
      error: error.message,
      sqlMessage: error.sqlMessage
    });
  }
});

// Get all system logs
router.get('/', adminAuth, async (req, res) => {
  try {
    // Query to get logs from the database
    const [logs] = await pool.query(
      `SELECT l.*, u.name as user_name, u.email as user_email
       FROM logs l
       LEFT JOIN users u ON l.user_id = u.user_id
       ORDER BY l.created_at DESC 
       LIMIT 100` // Limit to 100 most recent logs
    );
    
    res.json({ success: true, logs });
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch logs',
      error: error.message 
    });
  }
});

export default router;
