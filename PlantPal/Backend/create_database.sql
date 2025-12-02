-- PlantPal Database and User Setup
-- Copy and paste this into MySQL Workbench or command line

-- Create the database
CREATE DATABASE IF NOT EXISTS plantpal_db 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

-- Create the user with password
CREATE USER IF NOT EXISTS 'plantpal_user'@'localhost' 
  IDENTIFIED BY 'plantpal_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON plantpal_db.* TO 'plantpal_user'@'localhost';
FLUSH PRIVILEGES;

-- Test the connection
USE plantpal_db;
SELECT 'Setup Complete - Database is ready!' AS Status;
