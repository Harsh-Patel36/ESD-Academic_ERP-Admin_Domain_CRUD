-- ============================================================================
-- CSE 513-B (Enterprise Software Development) - Academic ERP
-- Topic 5.1: Student Domain CRUD
-- Script 3: insert_erp_domain.sql (Seed Data)
-- ============================================================================

USE academic_erp;

-- 1. Seed Departments
INSERT INTO Departments (department_id, name, capacity) VALUES
    (1, 'Admin', 20),
    (2, 'Faculty', 60),
    (3, 'Accounts', 15);

-- 2. Seed Employees
-- IMPORTANT FOR GOOGLE OAUTH RBAC DEMO:
-- Replace 'admin.erp@iiitb.ac.in' below with your Google Admin account email
-- (or configure ADMIN_EMAIL in backend/.env / application.properties).
INSERT INTO Employees (employee_id, first_name, last_name, email, title, photograph_path, department) VALUES
    (1, 'Harsh', 'Admin', 'admin.erp@iiitb.ac.in', 'Academic ERP Administrator', '/images/employees/admin1.png', 1),
    (2, 'Meera', 'Nair', 'meera.nair@iiitb.ac.in', 'Registrar Officer', '/images/employees/admin2.png', 1),
    (3, 'Badrinath', 'Ramaswamy', 'badrinath@iiitb.ac.in', 'Professor of CSE', '/images/employees/faculty1.png', 2),
    (4, 'Rohan', 'Kulkarni', 'rohan.accounts@iiitb.ac.in', 'Accounts Officer', '/images/employees/accounts1.png', 3);

-- 3. Seed Domains
-- Note: Domain 5 (MTech ECE) has 0 enrolled students so Delete Domain can be tested directly.
INSERT INTO Domains (domain_id, program, batch, capacity, qualification) VALUES
    (1, 'MTech CSE', '2026', 60, 'B.Tech / B.E. in CS/IT with valid GATE score'),
    (2, 'iMTech CSE', '2026', 120, '10+2 PCM with JEE Main qualification'),
    (3, 'iMTech ECE', '2026', 60, '10+2 PCM with JEE Main qualification'),
    (4, 'MTech AI & DS', '2026', 45, 'B.Tech / B.E. / M.Sc. in CS, Math, or Statistics'),
    (5, 'MTech ECE', '2026', 30, 'B.Tech / B.E. in ECE / EEE with valid GATE score');

-- 4. Seed Students (10 students across Domains 1-4)
INSERT INTO Students (student_id, roll_number, first_name, last_name, email, photograph_path, cgpa, total_credits, graduation_year, domain) VALUES
    (1,  'MT2026034', 'Harsh',    'Vardhan',   'harsh.vardhan@iiitb.ac.in',    '/images/students/mt2026034.png', 3.85, 36, 2028, 1),
    (2,  'MT2026013', 'Ananya',   'Sharma',    'ananya.sharma@iiitb.ac.in',    '/images/students/mt2026013.png', 3.92, 36, 2028, 1),
    (3,  'MT2026090', 'Karthik',  'Rao',       'karthik.rao@iiitb.ac.in',      '/images/students/mt2026090.png', 3.68, 32, 2028, 1),
    (4,  'MT2026123', 'Sneha',    'Patel',     'sneha.patel@iiitb.ac.in',      '/images/students/mt2026123.png', 3.74, 36, 2028, 1),
    (5,  'IMT2026001', 'Aarav',   'Mehta',     'aarav.mehta@iiitb.ac.in',      '/images/students/imt2026001.png', 3.60, 48, 2031, 2),
    (6,  'IMT2026002', 'Diya',    'Krishnan',  'diya.krishnan@iiitb.ac.in',    '/images/students/imt2026002.png', 3.88, 48, 2031, 2),
    (7,  'IMT2026003', 'Vikram',  'Desai',     'vikram.desai@iiitb.ac.in',     '/images/students/imt2026003.png', 3.55, 44, 2031, 2),
    (8,  'IMT2026101', 'Priya',   'Menon',     'priya.menon@iiitb.ac.in',      '/images/students/imt2026101.png', 3.79, 44, 2031, 3),
    (9,  'IMT2026102', 'Siddharth','Joshi',    'siddharth.joshi@iiitb.ac.in',  '/images/students/imt2026102.png', 3.62, 40, 2031, 3),
    (10, 'AI2026007',  'Neha',    'Iyer',      'neha.iyer@iiitb.ac.in',        '/images/students/ai2026007.png', 3.95, 36, 2028, 4);
