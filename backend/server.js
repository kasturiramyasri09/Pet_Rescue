import express from 'express';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import pool from './config/db.js';
import authRoutes from "./routes/authRoutes.js";
import rescueReportRoutes from "./routes/rescueReportRoutes.js";
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import petRoutes from './routes/petRoutes.js';
import reportRoutes from "./routes/reportRoutes.js";
import lostFoundRoutes from "./routes/lostFoundRoutes.js";
import adoptionRoutes from "./routes/adoptionRoutes.js";
import logRoutes from "./routes/logRoutes.js";
import notificationRoutes from './routes/notificationRoutes.js';
import claimRoutes from "./routes/claimRoutes.js";




dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Apply CORS middleware before any routes
app.use((req, res, next) => {
  // Allow requests from the frontend origin
  res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  next();
});


// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Test route
app.get('/test-route', (req, res) => {
  console.log('Test route hit');
  res.json({ success: true, message: 'Test route is working!' });
});

// Log all requests to database
app.use(async (req, res, next) => {
  const start = Date.now();
  
  // Skip logging for static assets and health checks
  if (req.path.includes('.') || req.path === '/health') {
    return next();
  }
  
  // Create a response handler to log after the response is sent
  const originalSend = res.send;
  res.send = function(body) {
    // Log the request
    (async () => {
      try {
        const userId = req.user?.id || req.user?.user_id || null;
        const userRole = req.user?.role;
        const isAdmin = userRole === 'admin';
        
        // Only set admin_id if the user is actually an admin
        let adminId = null;
        if (isAdmin && userId) {
          // Verify admin exists in the users table with role='admin'
          try {
            const [admin] = await pool.query(
              'SELECT user_id FROM users WHERE user_id = ? AND role = ?',
              [userId, 'admin']
            );
            adminId = admin[0]?.user_id || null;
          } catch (err) {
            console.error('Error verifying admin:', err);
            adminId = null;
          }
        }

        const userAgent = req.headers['user-agent'] || '';
        const ip = req.ip || req.connection.remoteAddress;
        const method = req.method;
        const url = req.originalUrl;
        const statusCode = res.statusCode;
        
        // Map HTTP methods to action types
        const actionMap = {
          'GET': 'view',
          'POST': 'create',
          'PUT': 'update',
          'PATCH': 'update',
          'DELETE': 'delete'
        };
        
        // Extract table name from URL (e.g., /api/users -> users)
        const tableMatch = url.match(/\/api\/([^\/?#]+)/);
        const tableName = tableMatch ? tableMatch[1] : 'api_request';
        
        // Only log if it's not an admin request or if admin exists
        if (!isAdmin || (isAdmin && adminId !== null)) {
          await pool.execute(
            `INSERT INTO logs 
             (user_id, admin_id, action_type, table_name, ip_address, user_agent) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              isAdmin ? null : userId, // user_id (null for admin actions)
              adminId,                // admin_id (null for non-admin or if admin not found)
              actionMap[method] || 'other',
              tableName,
              ip,
              userAgent
            ]
          );
        }
      } catch (error) {
        console.error('Error logging request:', error);
      }
    })();
    
    return originalSend.call(this, body);
  };
  
  next();
});
app.use('/api/notifications', notificationRoutes);
app.use("/api/claims", claimRoutes);
// Log all requests for debugging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  console.log('Headers:', req.headers);
  next();
});

// Password hashing
export async function hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
}

export async function verifyPassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
}

app.use('/api/auth', authRoutes);

app.use('/api/users', userRoutes);
app.use('/api/admins', adminRoutes);
app.use('/api/pets', petRoutes);

app.use('/api/rescue-reports', rescueReportRoutes);

// Adoption, logs, etc.
app.use('/api/reports', reportRoutes);
app.use('/api/lost-found', lostFoundRoutes);

// Test database connection
app.get('/test-db', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 as test');
        res.json({ success: true, message: 'Database connection successful', data: rows[0] });
    } catch (error) {
        console.error('Database connection error:', error);
        res.status(500).json({ success: false, message: 'Database connection failed', error: error.message });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error Stack:', err.stack);
    
    // Default error status and message
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    
    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            message: 'Invalid token',
            error: 'Token verification failed'
        });
    }
    
    // Handle database errors
    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            success: false,
            message: 'Duplicate entry',
            error: 'This record already exists'
        });
    }
    
    // Handle validation errors
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Validation Error',
            error: err.message
        });
    }
    
    // Handle other errors
    res.status(statusCode).json({
        success: false,
        message: message,
        error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong!',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found' });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});