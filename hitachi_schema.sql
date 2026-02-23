-- ============================================
-- Hitachi Employee & Project Management System
-- Database: AWS Aurora RDS (MySQL Compatible)
-- ============================================

-- Create Database
CREATE DATABASE IF NOT EXISTS hitachi_employee_management;

-- Use the database
USE hitachi_employee_management;

-- Drop tables if they exist (in reverse order of dependencies)
DROP TABLE IF EXISTS team_roster;
DROP TABLE IF EXISTS employee_assignments;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS project_streams;
DROP TABLE IF EXISTS accounts;
DROP TABLE IF EXISTS employees;

-- ============================================
-- Table: employees
-- Description: Core employee information
-- ============================================
CREATE TABLE employees (
    employee_id INT AUTO_INCREMENT PRIMARY KEY,
    employee_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    date_of_hire DATE NOT NULL,
    date_of_birth DATE,
    team VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_employee_name (employee_name),
    INDEX idx_email (email),
    INDEX idx_team (team),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: accounts
-- Description: Customer/Client accounts (Toyota, etc.)
-- ============================================
CREATE TABLE accounts (
    account_id INT AUTO_INCREMENT PRIMARY KEY,
    account_name VARCHAR(100) NOT NULL,
    account_code VARCHAR(20) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_account_name (account_name),
    INDEX idx_account_code (account_code),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: project_streams
-- Description: Project categorization streams
-- ============================================
CREATE TABLE project_streams (
    stream_id INT AUTO_INCREMENT PRIMARY KEY,
    stream_name VARCHAR(50) NOT NULL,
    stream_code VARCHAR(20) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_stream_name (stream_name),
    INDEX idx_stream_code (stream_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: projects
-- Description: Projects under accounts
-- ============================================
CREATE TABLE projects (
    project_id INT AUTO_INCREMENT PRIMARY KEY,
    account_id INT NOT NULL,
    project_name VARCHAR(100) NOT NULL,
    project_code VARCHAR(20) NOT NULL UNIQUE,
    project_stream VARCHAR(50),
    start_date DATE,
    end_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (account_id) REFERENCES accounts(account_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    INDEX idx_account_id (account_id),
    INDEX idx_project_name (project_name),
    INDEX idx_project_code (project_code),
    INDEX idx_project_stream (project_stream),
    INDEX idx_is_active (is_active),
    INDEX idx_dates (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: employee_assignments
-- Description: Maps employees to accounts and projects
-- ============================================
CREATE TABLE employee_assignments (
    assignment_id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    account_id INT NOT NULL,
    project_id INT,
    start_date DATE NOT NULL,
    end_date DATE,
    allocation_percentage DECIMAL(5,2) DEFAULT 100.00,
    is_billable BOOLEAN DEFAULT TRUE,
    role VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (account_id) REFERENCES accounts(account_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    INDEX idx_employee_id (employee_id),
    INDEX idx_account_id (account_id),
    INDEX idx_project_id (project_id),
    INDEX idx_dates (start_date, end_date),
    INDEX idx_is_billable (is_billable),
    INDEX idx_composite (employee_id, account_id, start_date),
    
    -- Ensure allocation percentage is valid
    CONSTRAINT chk_allocation CHECK (allocation_percentage > 0 AND allocation_percentage <= 100),
    -- Ensure end_date is after start_date
    CONSTRAINT chk_dates CHECK (end_date IS NULL OR end_date >= start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: team_roster
-- Description: Team member roster with shift and location
-- ============================================
CREATE TABLE team_roster (
    roster_id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    project_id INT NOT NULL,
    shift VARCHAR(20),
    location VARCHAR(100),
    effective_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    INDEX idx_employee_id (employee_id),
    INDEX idx_project_id (project_id),
    INDEX idx_shift (shift),
    INDEX idx_location (location),
    INDEX idx_effective_date (effective_date),
    INDEX idx_composite (project_id, employee_id, effective_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Sample Data Inserts
-- ============================================

-- Insert Accounts
INSERT INTO accounts (account_name, account_code) VALUES
('Toyota', 'TOYOTA'),
('Hitachi', 'HITACHI');

-- Insert Project Streams
INSERT INTO project_streams (stream_name, stream_code, description) VALUES
('SRE Team 3', 'SRE-T3', 'Site Reliability Engineering Team 3'),
('TQCN', 'TQCN', 'Toyota Quality Control Network'),
('CPS', 'CPS', 'Connected Production System'),
('EDER', 'EDER', 'Enterprise Data Engineering Resource'),
('TIS', 'TIS', 'Technology Infrastructure Services');

-- Insert Projects
INSERT INTO projects (account_id, project_name, project_code, project_stream, start_date, is_active) VALUES
(1, 'SRE Team 3', 'SRE-T3', 'SRE-T3', '2024-01-01', TRUE),
(1, 'Toyota Quality Control Network', 'TQCN', 'TQCN', '2024-01-01', TRUE),
(1, 'Connected Production System', 'CPS-01', 'CPS', '2024-06-01', TRUE),
(2, 'Enterprise Data Engineering', 'EDER', 'EDER', '2024-01-01', TRUE),
(2, 'Technology Infrastructure', 'TIS', 'TIS', '2024-01-01', TRUE);

-- Insert Sample Employees
INSERT INTO employees (employee_name, email, date_of_hire, date_of_birth, team) VALUES
('Bhargav', 'bhargav@hitachi.com', '2024-01-15', '1995-05-20', 'Engineering'),
('Prakash', 'prakash@hitachi.com', '2023-06-01', '1994-08-15', 'SRE'),
('Siva', 'siva@hitachi.com', '2023-03-10', '1996-02-28', 'SRE'),
('Sridhar', 'sridhar@hitachi.com', '2022-11-05', '1993-11-12', 'Engineering');

-- Insert Sample Employee Assignments
INSERT INTO employee_assignments (employee_id, account_id, project_id, start_date, end_date, is_billable, allocation_percentage, role) VALUES
-- Bhargav assignments
(1, 2, 4, '2026-03-01', NULL, TRUE, 100.00, 'Senior Engineer'),
(1, 1, 1, '2025-01-01', '2026-06-30', TRUE, 100.00, 'SRE Engineer'),

-- Prakash assignments
(2, 2, 4, '2023-06-01', NULL, TRUE, 100.00, 'Lead Engineer'),

-- Siva assignments
(3, 1, 1, '2023-03-10', NULL, TRUE, 100.00, 'SRE Engineer'),

-- Sridhar assignments
(4, 1, 2, '2024-01-01', NULL, TRUE, 100.00, 'Quality Engineer');

-- Insert Sample Team Roster
INSERT INTO team_roster (employee_id, project_id, shift, location, effective_date) VALUES
(1, 1, 'General', 'Bengaluru', '2025-01-01'),
(2, 4, 'General', 'Bengaluru', '2023-06-01'),
(3, 1, 'Night', 'Bengaluru', '2023-03-10'),
(4, 2, 'General', 'Tokyo', '2024-01-01');

-- ============================================
-- Useful Queries
-- ============================================

-- Query: Get all active employees with their current assignments
-- SELECT 
--     e.employee_name,
--     a.account_name,
--     p.project_name,
--     ea.start_date,
--     ea.end_date,
--     ea.is_billable,
--     ea.allocation_percentage
-- FROM employees e
-- LEFT JOIN employee_assignments ea ON e.employee_id = ea.employee_id
-- LEFT JOIN accounts a ON ea.account_id = a.account_id
-- LEFT JOIN projects p ON ea.project_id = p.project_id
-- WHERE e.is_active = TRUE
--     AND (ea.end_date IS NULL OR ea.end_date >= CURDATE())
-- ORDER BY e.employee_name;

-- Query: Count team members per project
-- SELECT 
--     p.project_name,
--     p.project_code,
--     COUNT(DISTINCT ea.employee_id) as team_size,
--     SUM(CASE WHEN ea.is_billable = TRUE THEN 1 ELSE 0 END) as billable_count,
--     SUM(CASE WHEN ea.is_billable = FALSE THEN 1 ELSE 0 END) as non_billable_count
-- FROM projects p
-- LEFT JOIN employee_assignments ea ON p.project_id = ea.project_id
-- WHERE (ea.end_date IS NULL OR ea.end_date >= CURDATE())
-- GROUP BY p.project_id, p.project_name, p.project_code
-- ORDER BY team_size DESC;

-- Query: Get roster for a specific project
-- SELECT 
--     e.employee_name,
--     tr.shift,
--     tr.location,
--     tr.effective_date
-- FROM team_roster tr
-- JOIN employees e ON tr.employee_id = e.employee_id
-- JOIN projects p ON tr.project_id = p.project_id
-- WHERE p.project_code = 'SRE-T3'
-- ORDER BY tr.shift, e.employee_name;

-- Query: Employee allocation summary
-- SELECT 
--     e.employee_name,
--     SUM(ea.allocation_percentage) as total_allocation,
--     GROUP_CONCAT(CONCAT(p.project_code, ' (', ea.allocation_percentage, '%)') SEPARATOR ', ') as projects
-- FROM employees e
-- JOIN employee_assignments ea ON e.employee_id = ea.employee_id
-- JOIN projects p ON ea.project_id = p.project_id
-- WHERE (ea.end_date IS NULL OR ea.end_date >= CURDATE())
-- GROUP BY e.employee_id, e.employee_name
-- HAVING total_allocation > 100
-- ORDER BY total_allocation DESC;

-- ============================================
-- Performance Recommendations
-- ============================================
-- 1. Enable Aurora Query Cache for frequently run queries
-- 2. Use Aurora Read Replicas for reporting queries
-- 3. Partition employee_assignments table by year if data grows large
-- 4. Consider materialized views for complex aggregations
-- 5. Enable Aurora Performance Insights for monitoring
-- 6. Use Aurora Serverless v2 for variable workloads

-- ============================================
-- Backup & Maintenance
-- ============================================
-- 1. Enable Aurora Automated Backups (retention: 7-35 days)
-- 2. Create manual snapshots before major schema changes
-- 3. Use Aurora Backtrack for point-in-time recovery
-- 4. Schedule ANALYZE TABLE monthly for query optimization
-- 5. Monitor table growth and index usage via Performance Schema
