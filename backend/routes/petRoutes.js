import express from 'express';
import pool from '../config/db.js';
import { auth, adminAuth } from '../middleware/auth.js';

const router = express.Router();

// Get accepted pets (admin only)
router.get('/admin/accepted', (req, res, next) => {
  console.log('Received request to /pets/admin/accepted');
  console.log('Request URL:', req.originalUrl);
  console.log('Request method:', req.method);
  console.log('Request headers:', req.headers);
  next();
}, adminAuth, async (req, res) => {
  try {
    console.log('Fetching accepted pets from database...');
    const [pets] = await pool.query(`
      SELECT p.*, u.name as owner_name, u.email as contact_email 
      FROM pets p
      LEFT JOIN users u ON p.created_by = u.user_id
      WHERE p.status = 'Accepted'
      ORDER BY p.updated_at DESC
    `);
    console.log(`Found ${pets.length} accepted pets`);
    res.json({ success: true, pets });
  } catch (error) {
    console.error('Error fetching accepted pets:', error);
    res.status(500).json({ success: false, message: 'Error fetching accepted pets', error: error.message });
  }
});

// Browse pets with filters (public)
router.get('/browse', async (req, res) => {
    try {
        const { type = 'adoption', species, breed, gender, minAge, maxAge } = req.query;
        
        let query, params = [];
        
        // Base queries for different pet types
        if (type === 'adoption') {
            query = `
                SELECT p.*, u.name as owner_name, u.email as contact_email 
                FROM pets p
                LEFT JOIN users u ON p.created_by = u.user_id
                WHERE p.status = 'Available'
            `;
        } else if (type === 'lost') {
            query = `
                SELECT 
                    lp.report_id as id,
                    lp.pet_name as name,
                    lp.species,
                    lp.breed,
                    lp.color,
                    NULL as gender,
                    NULL as age,
                    lp.last_seen_location as location,
                    lp.last_seen_date as date,
                    lp.image_url,
                    'lost' as pet_type,
                    u.name as owner_name,
                    u.email as contact_email
                FROM lost_pets lp
                JOIN users u ON lp.user_id = u.user_id
                WHERE lp.status != 'resolved'
            `;
        } else if (type === 'found') {
            query = `
                SELECT 
                    fp.report_id as id,
                    'Found Pet' as name,
                    fp.species,
                    fp.breed,
                    fp.color,
                    NULL as gender,
                    NULL as age,
                    fp.found_location as location,
                    fp.found_date as date,
                    fp.image_url,
                    'found' as pet_type,
                    u.name as reporter_name,
                    u.email as contact_email
                FROM found_pets fp
                JOIN users u ON fp.reported_by = u.user_id
                WHERE fp.status != 'resolved'
            `;
        } else {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid pet type. Must be one of: adoption, lost, found' 
            });
        }

        // Add filters
        if (species) {
            query += ' AND species = ?';
            params.push(species);
        }
        if (breed) {
            query += ' AND breed LIKE ?';
            params.push(`%${breed}%`);
        }
        if (gender && type === 'adoption') {
            query += ' AND gender = ?';
            params.push(gender);
        }
        if (minAge && type === 'adoption') {
            query += ' AND age >= ?';
            params.push(minAge);
        }
        if (maxAge && type === 'adoption') {
            query += ' AND age <= ?';
            params.push(maxAge);
        }

        // Add sorting
        if (type === 'lost') {
            query += ' ORDER BY last_seen_date DESC';
        } else if (type === 'found') {
            query += ' ORDER BY found_date DESC';
        } else {
            query += ' ORDER BY p.created_at DESC';
        }

        const [pets] = await pool.query(query, params);
        
        res.json({ 
            success: true, 
            data: pets.map(pet => ({
                ...pet,
                id: pet.id || pet.pet_id,
                name: pet.name || 'Unnamed Pet',
                image_url: pet.image_url || '/placeholder-pet.jpg'
            }))
        });
    } catch (error) {
        console.error('Browse pets error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch pets',
            error: error.message 
        });
    }
});

// Get all pets (public)
router.get('/', async (req, res) => {
    try {
        const [pets] = await pool.query('SELECT * FROM pets');
        res.json({ success: true, data: pets });
    } catch (error) {
        console.error('Get pets error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get pet by ID (public)
router.get('/:pet_id', async (req, res) => {
    try {
        const { pet_id } = req.params;
        const [pets] = await pool.query('SELECT * FROM pets WHERE pet_id = ?', [pet_id]);
        
        if (pets.length === 0) {
            return res.status(404).json({ success: false, message: 'Pet not found' });
        }
        
        res.json({ success: true, data: pets[0] });
    } catch (error) {
        console.error('Get pet by ID error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get user's lost pets
router.get('/my-lost-pets', auth, async (req, res) => {
    try {
        const userId = req.user.userId;
        const [pets] = await pool.query(
            'SELECT * FROM pets WHERE created_by = ? AND status = ? ORDER BY created_at DESC',
            [userId, 'lost']
        );
        res.json({ success: true, data: pets });
    } catch (error) {
        console.error('Get lost pets error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get user's found pets
router.get('/my-found-pets', auth, async (req, res) => {
    try {
        const userId = req.user.userId;
        const [pets] = await pool.query(
            'SELECT * FROM pets WHERE created_by = ? AND status = ? ORDER BY created_at DESC',
            [userId, 'found']
        );
        res.json({ success: true, data: pets });
    } catch (error) {
        console.error('Get found pets error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Admin routes for pet management
const adminRouter = express.Router();
adminRouter.use(adminAuth);

// Add new pet (Admin only)
adminRouter.post('/', async (req, res) => {
    try {
        // Log raw request data
        console.log('=== RAW REQUEST DATA ===');
        console.log('Headers:', JSON.stringify(req.headers, null, 2));
        console.log('Raw body:', req.body);
        console.log('Body keys:', Object.keys(req.body));
        console.log('Body values:', JSON.stringify(req.body, null, 2));
        
        // Check if image_url exists in the request
        console.log('image_url in request?', 'image_url' in req.body);
        console.log('All request body fields:');
        for (const [key, value] of Object.entries(req.body)) {
            console.log(`- ${key}:`, value);
        }
        
        // Make sure we're using the correct field names that match the request
        const petData = {
            name: req.body.name,
            age: req.body.age,
            breed: req.body.breed,
            species: req.body.type, // Note: type in request maps to species in DB
            description: req.body.description,
            gender: req.body.gender || 'Male',
            status: req.body.status || 'Available',
            image_url: req.body.image_url || req.body['image_url'] || '' // Try both formats
        };

        console.log('=== PROCESSED PET DATA ===');
        console.log(JSON.stringify(petData, null, 2));
        console.log('image_url in petData:', petData.image_url);

        const [result] = await pool.query(
            'INSERT INTO pets SET ?',
            [petData]
        );
        
        const [newPet] = await pool.query('SELECT * FROM pets WHERE pet_id = ?', [result.insertId]);
        
        console.log('Saved pet data:', JSON.stringify(newPet[0], null, 2));
        
        res.status(201).json({
            success: true,
            message: 'Pet added successfully',
            data: newPet[0]
        });
    } catch (error) {
        console.error('Add pet error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to add pet',
            error: error.message 
        });
    }
});
// Update pet (Admin only)
adminRouter.put('/:pet_id', async (req, res) => {
    try {
        const { pet_id } = req.params;
        const { name, age, breed, type, description } = req.body;
        
        // Check if pet exists
        const [pets] = await pool.query('SELECT * FROM pets WHERE pet_id = ?', [pet_id]);
        if (pets.length === 0) {
            return res.status(404).json({ success: false, message: 'Pet not found' });
        }
        
        // Update pet
        await pool.query(
            'UPDATE pets SET name = COALESCE(?, name), age = COALESCE(?, age), ' +
            'breed = COALESCE(?, breed), species = COALESCE(?, species), ' +
            'description = COALESCE(?, description) WHERE pet_id = ?',
            [name, age, breed, type, description, pet_id]
        );
        
        // Get updated pet
        const [updatedPet] = await pool.query('SELECT * FROM pets WHERE pet_id = ?', [pet_id]);
        
        res.json({
            success: true,
            message: 'Pet updated successfully',
            data: updatedPet[0]
        });
    } catch (error) {
        console.error('Update pet error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Delete pet (Admin only)
adminRouter.delete('/:pet_id', async (req, res) => {
    try {
        const { pet_id } = req.params;
        
        // Check if pet exists
        const [pets] = await pool.query('SELECT * FROM pets WHERE pet_id = ?', [pet_id]);
        if (pets.length === 0) {
            return res.status(404).json({ success: false, message: 'Pet not found' });
        }
        
        // Delete pet
        await pool.query('DELETE FROM pets WHERE pet_id = ?', [pet_id]);
        
        res.json({
            success: true,
            message: 'Pet deleted successfully'
        });
    } catch (error) {
        console.error('Delete pet error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Lost and Found Pet Requests

// Report a lost pet
router.post('/lost', auth, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { 
            pet_name, 
            species, 
            breed, 
            color, 
            last_seen_date, 
            last_seen_location, 
            description, 
            contact_phone,
            image_url
        } = req.body;

        // Validate required fields
        if (!pet_name || !species || !last_seen_location) {
            return res.status(400).json({ 
                success: false, 
                message: 'Pet name, species, and last seen location are required' 
            });
        }

        const [result] = await pool.query(
            `INSERT INTO lost_pets 
             (user_id, pet_name, species, breed, color, last_seen_date, 
              last_seen_location, description, contact_phone, image_url, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'reported')`,
            [userId, pet_name, species, breed, color, last_seen_date, 
             last_seen_location, description, contact_phone, image_url]
        );

        const [newReport] = await pool.query(
            'SELECT * FROM lost_pets WHERE report_id = ?', 
            [result.insertId]
        );

        res.status(201).json({
            success: true,
            message: 'Lost pet report submitted successfully',
            data: newReport[0]
        });
    } catch (error) {
        console.error('Report lost pet error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to submit lost pet report',
            error: error.message 
        });
    }
});

// Report a found pet
router.post('/found', auth, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { 
            species, 
            breed, 
            color, 
            found_date, 
            found_location, 
            description, 
            contact_phone,
            image_url
        } = req.body;

        // Validate required fields
        if (!species || !found_location) {
            return res.status(400).json({ 
                success: false, 
                message: 'Species and found location are required' 
            });
        }

        const [result] = await pool.query(
            `INSERT INTO found_pets 
             (reported_by, species, breed, color, found_date, 
              found_location, description, contact_phone, image_url, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'reported')`,
            [userId, species, breed, color, found_date, 
             found_location, description, contact_phone, image_url]
        );

        const [newReport] = await pool.query(
            'SELECT * FROM found_pets WHERE report_id = ?', 
            [result.insertId]
        );

        res.status(201).json({
            success: true,
            message: 'Found pet report submitted successfully',
            data: newReport[0]
        });
    } catch (error) {
        console.error('Report found pet error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to submit found pet report',
            error: error.message 
        });
    }
});

// Get all lost pets (public)
router.get('/lost', async (req, res) => {
    try {
        const [reports] = await pool.query(
            `SELECT lp.*, u.name as reporter_name, u.email as reporter_email 
             FROM lost_pets lp
             JOIN users u ON lp.user_id = u.user_id
             WHERE lp.status != 'resolved'
             ORDER BY lp.last_seen_date DESC`
        );
        
        res.json({ 
            success: true, 
            count: reports.length,
            data: reports 
        });
    } catch (error) {
        console.error('Get lost pets error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to retrieve lost pets' 
        });
    }
});

// Get all found pets (public)
router.get('/found', async (req, res) => {
    try {
        const [reports] = await pool.query(
            `SELECT fp.*, u.name as reporter_name, u.email as reporter_email 
             FROM found_pets fp
             JOIN users u ON fp.reported_by = u.user_id
             WHERE fp.status != 'resolved'
             ORDER BY fp.found_date DESC`
        );
        
        res.json({ 
            success: true, 
            count: reports.length,
            data: reports 
        });
    } catch (error) {
        console.error('Get found pets error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to retrieve found pets' 
        });
    }
});

// Get my lost pet reports
router.get('/my-lost-pets', auth, async (req, res) => {
    try {
        const [reports] = await pool.query(
            'SELECT * FROM lost_pets WHERE user_id = ? ORDER BY report_date DESC',
            [req.user.userId]
        );
        
        res.json({ 
            success: true, 
            count: reports.length,
            data: reports 
        });
    } catch (error) {
        console.error('Get my lost pets error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to retrieve your lost pet reports' 
        });
    }
});

// Get my found pet reports
router.get('/my-found-pets', auth, async (req, res) => {
    try {
        const [reports] = await pool.query(
            'SELECT * FROM found_pets WHERE reported_by = ? ORDER BY report_date DESC',
            [req.user.userId]
        );
        
        res.json({ 
            success: true, 
            count: reports.length,
            data: reports 
        });
    } catch (error) {
        console.error('Get my found pets error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to retrieve your found pet reports' 
        });
    }
});

// Update lost pet report status
router.patch('/lost/:id/status', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const userId = req.user.userId;

        // Check if the report exists and belongs to the user
        const [report] = await pool.query(
            'SELECT * FROM lost_pets WHERE report_id = ? AND user_id = ?',
            [id, userId]
        );

        if (report.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Report not found or you do not have permission to update it'
            });
        }

        // Update status
        await pool.query(
            'UPDATE lost_pets SET status = ? WHERE report_id = ?',
            [status, id]
        );

        res.json({
            success: true,
            message: 'Lost pet report status updated successfully'
        });
    } catch (error) {
        console.error('Update lost pet status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update lost pet report status'
        });
    }
});

// Update found pet report status
router.patch('/found/:id/status', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const userId = req.user.userId;

        // Check if the report exists and was created by the user
        const [report] = await pool.query(
            'SELECT * FROM found_pets WHERE report_id = ? AND reported_by = ?',
            [id, userId]
        );

        if (report.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Report not found or you do not have permission to update it'
            });
        }

        // Update status
        await pool.query(
            'UPDATE found_pets SET status = ? WHERE report_id = ?',
            [status, id]
        );

        res.json({
            success: true,
            message: 'Found pet report status updated successfully'
        });
    } catch (error) {
        console.error('Update found pet status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update found pet report status'
        });
    }
});

// Mount admin routes under /admin
router.use('/admin', adminRouter);

export default router;
