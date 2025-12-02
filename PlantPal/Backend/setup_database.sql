-- PlantPal Database Setup Script
-- Run this in MySQL Workbench or mysql command line

-- Create database
CREATE DATABASE IF NOT EXISTS plantpal_db 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

-- Create user for the application (if it doesn't exist)
CREATE USER IF NOT EXISTS 'plantpal_user'@'localhost' IDENTIFIED BY 'plantpal_password';

-- Grant all privileges on plantpal_db to plantpal_user
GRANT ALL PRIVILEGES ON plantpal_db.* TO 'plantpal_user'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;

-- Verify database was created
SHOW DATABASES LIKE 'plantpal_db';

-- Use the database
USE plantpal_db;

-- Show that database is empty (tables will be created by Prisma)
SHOW TABLES;

-- Success message
SELECT 'Database setup complete! Now run: npm run prisma:migrate in Backend folder' AS message;
