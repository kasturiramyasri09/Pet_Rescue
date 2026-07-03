-- Add role column to users table if it doesn't exist
SET @dbname = DATABASE();
SET @tablename = 'users';
SET @columnname = 'role';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE (TABLE_SCHEMA = @dbname)
    AND (TABLE_NAME = @tablename)
    AND (COLUMN_NAME = @columnname)
  ) = 0,
  "ALTER TABLE users ADD COLUMN role ENUM('user', 'admin') DEFAULT 'user' AFTER password;",
  "SELECT 'Column already exists'"
));

PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Migrate existing admins to users table
INSERT INTO users (name, email, password, role, created_at)
SELECT name, email, password, 'admin', created_at 
FROM admins 
WHERE email NOT IN (SELECT email FROM users);

-- Update any existing users with NULL role to 'user'
UPDATE users SET role = 'user' WHERE role IS NULL OR role NOT IN ('user', 'admin');
