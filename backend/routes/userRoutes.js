import express from 'express';
import pool from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { auth } from "../middleware/auth.js";
import { isAdmin } from "../middleware/isAdmin.js";

const router = express.Router();
// Register new user
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        
        // Check if user already exists
        const [existingUser] = await pool.query(
            'SELECT * FROM users WHERE email = ? OR phone = ?', 
            [email, phone]
        );
        
        if (existingUser.length > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'User with this email or phone already exists' 
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create user
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, phone]
        );

        // Generate JWT token
        const token = jwt.sign(
            { userId: result.insertId },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: {
                id: result.insertId,
                name,
                email,
                phone
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// User login (email or phone)
router.post('/login', async (req, res) => {
    try {
        const { email, phone, password } = req.body;
        
        if ((!email && !phone) || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide email/phone and password' 
            });
        }

        // Find user by email or phone
        let query = 'SELECT * FROM users WHERE ';
        const params = [];
        
        if (email) {
            query += 'email = ?';
            params.push(email);
        } else if (phone) {
            query += 'phone = ?';
            params.push(phone);
        }

        const [users] = await pool.query(query, params);
        
        if (users.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid credentials' 
            });
        }

        const user = users[0];
        
        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid credentials' 
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.user_id },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        // Remove password from user object
        const { password: _, ...userWithoutPassword } = user;

        res.json({
            success: true,
            message: 'User logged in successfully',
            token,
            user: userWithoutPassword
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});


// Get current user's profile
router.get("/profile", auth, async (req, res) => {
    try {
        const userId = req.userId || req.user?.userId || req.user?.user_id;

        const [user] = await pool.query(
            'SELECT user_id, name, email, phone, age, address, pincode, created_at FROM users WHERE user_id = ?',
            [userId]
        );
        
        if (user.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        res.json({
            success: true,
            user: user[0]
        });
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
    try {
        const { name, email, phone, age, address, pincode } = req.body;
        const userId = req.userId || req.user?.userId || req.user?.user_id;

        // Check if email or phone already exists for other users
        const [existingUser] = await pool.query(
            'SELECT * FROM users WHERE (email = ? OR phone = ?) AND user_id != ?',
            [email, phone, userId]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Email or phone already in use by another account'
            });
        }

        const [result] = await pool.query(
            'UPDATE users SET name = ?, email = ?, phone = ?, age = ?, address = ?, pincode = ? WHERE user_id = ?',
            [name, email, phone, age || null, address || null, pincode || null, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const [updatedUser] = await pool.query(
            'SELECT user_id, name, email, phone, age, address, pincode, created_at FROM users WHERE user_id = ?',
            [userId]
        );

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: updatedUser[0]
        });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Change password
router.put('/change-password', auth, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.userId || req.user?.userId || req.user?.user_id;

        // Get user's current password
        const [users] = await pool.query(
            'SELECT password FROM users WHERE user_id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Verify current password
        const isMatch = await verifyPassword(currentPassword, users[0].password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Hash new password
        const hashedPassword = await hashPassword(newPassword);

        // Update password
        await pool.query(
            'UPDATE users SET password = ? WHERE user_id = ?',
            [hashedPassword, userId]
        );

        res.json({
            success: true,
            message: 'Password updated successfully'
        });
    } catch (error) {
        console.error('Password change error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Delete user account
router.delete('/', auth, async (req, res) => {
    try {
        const { password } = req.body;
        const userId = req.userId || req.user?.userId || req.user?.user_id;

        // Verify password
        const [users] = await pool.query(
            'SELECT password FROM users WHERE user_id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const isMatch = await verifyPassword(password, users[0].password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Incorrect password'
            });
        }

        // Delete user (or mark as inactive, depending on your requirements)
        await pool.query('DELETE FROM users WHERE user_id = ?', [userId]);

        res.json({
            success: true,
            message: 'Account deleted successfully'
        });
    } catch (error) {
        console.error('Account deletion error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Admin: Get all users (admin only)
router.get('/all', auth, isAdmin, async (req, res) => {
    try {
        const [users] = await pool.query(
            'SELECT user_id, name, email, phone, created_at, updated_at FROM users'
        );
        
        res.json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Admin: Get user by ID (admin only)
router.get('/:id', auth, isAdmin, async (req, res) => {
    try {
        const [user] = await pool.query(
            'SELECT user_id, name, email, phone, created_at, updated_at FROM users WHERE user_id = ?',
            [req.params.id]
        );
        
        if (user.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        res.json({
            success: true,
            user: user[0]
        });
    } catch (error) {
        console.error('Get user by ID error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

export default router;
