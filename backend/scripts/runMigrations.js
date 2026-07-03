import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'pet_rescue_portal',
    multipleStatements: true
};

async function runMigrations() {
    let connection;
    try {
        // Create a connection to the database
        connection = await mysql.createConnection({
            ...dbConfig,
            multipleStatements: true
        });

        console.log('Connected to the database');

        // Read and execute each migration file
        const migrationsDir = path.join(__dirname, '..', 'migrations');
        const migrationFiles = fs.readdirSync(migrationsDir)
            .filter(file => file.endsWith('.sql'))
            .sort(); // Ensure migrations run in order

        console.log(`Found ${migrationFiles.length} migration files`);

        for (const file of migrationFiles) {
            const filePath = path.join(migrationsDir, file);
            console.log(`\nRunning migration: ${file}`);
            
            const sql = fs.readFileSync(filePath, 'utf8');
            
            try {
                await connection.beginTransaction();
                await connection.query(sql);
                await connection.commit();
                console.log(`✅ Successfully executed ${file}`);
            } catch (error) {
                await connection.rollback();
                console.error(`❌ Error executing ${file}:`, error.message);
                throw error; // Stop execution on error
            }
        }

        console.log('\n🎉 All migrations completed successfully!');
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
            console.log('Database connection closed');
        }
    }
}

// Run the migrations
runMigrations();
