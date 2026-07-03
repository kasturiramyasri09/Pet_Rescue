import pool from '../config/db.js';
import { hashPassword } from '../utils/authUtils.js';

async function migrateAdmins() {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    console.log('Starting admin migration...');
    
    // Check if role column exists, if not add it
    try {
      await connection.query(`
        ALTER TABLE users 
        ADD COLUMN IF NOT EXISTS role ENUM('user', 'admin', 'superadmin') DEFAULT 'user' AFTER password
      `);
      console.log('Verified/Added role column to users table');
    } catch (err) {
      console.error('Error adding role column:', err);
      throw err;
    }
    
    // Get all admins from admins table
    const [admins] = await connection.query('SELECT * FROM admins');
    console.log(`Found ${admins.length} admins to migrate`);
    
    let migratedCount = 0;
    let skippedCount = 0;
    
    // Insert each admin into users table if not exists
    for (const admin of admins) {
      try {
        // Check if admin with this email already exists in users table
        const [existing] = await connection.query(
          'SELECT * FROM users WHERE email = ?',
          [admin.email]
        );
        
        if (existing.length > 0) {
          // Update existing user to admin role
          await connection.query(
            "UPDATE users SET role = 'admin' WHERE email = ?",
            [admin.email]
          );
          console.log(`Updated existing user ${admin.email} to admin role`);
          skippedCount++;
        } else {
          // Insert new admin user
          await connection.query(
            'INSERT INTO users (name, email, password, role, created_at) VALUES (?, ?, ?, ?, ?)',
            [admin.name, admin.email, admin.password, 'admin', admin.created_at]
          );
          console.log(`Migrated admin: ${admin.email}`);
          migratedCount++;
        }
      } catch (err) {
        console.error(`Error migrating admin ${admin.email}:`, err);
        // Continue with next admin on error
      }
    }
    
    await connection.commit();
    
    console.log('\nMigration completed:');
    console.log(`- Total admins in source: ${admins.length}`);
    console.log(`- Successfully migrated: ${migratedCount}`);
    console.log(`- Updated existing users: ${skippedCount}`);
    
  } catch (err) {
    await connection.rollback();
    console.error('Migration failed:', err);
    process.exit(1);
  } finally {
    connection.release();
    process.exit(0);
  }
}

// Run the migration
migrateAdmins().catch(console.error);
