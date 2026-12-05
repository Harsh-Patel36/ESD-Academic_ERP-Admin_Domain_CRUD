-- ============================================================================
-- CSE 513-B (Enterprise Software Development) - Academic ERP
-- Topic 5.1: Student Domain CRUD
-- Script 2: alter_erp_domain.sql (Constraints, Unique Keys, and Foreign Keys)
-- ============================================================================

USE academic_erp;

-- Domains: composite unique constraint on (program, batch) and positive capacity check
ALTER TABLE Domains
    ADD CONSTRAINT uk_domains_program_batch UNIQUE (program, batch),
    ADD CONSTRAINT chk_domains_capacity CHECK (capacity > 0);

-- Students: unique roll_number & email, and FK to Domains(domain_id)
ALTER TABLE Students
    ADD CONSTRAINT uk_students_roll_number UNIQUE (roll_number),
    ADD CONSTRAINT uk_students_email UNIQUE (email),
    ADD CONSTRAINT fk_students_domain
        FOREIGN KEY (domain) REFERENCES Domains (domain_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT;

-- Departments: unique department name
ALTER TABLE Departments
    ADD CONSTRAINT uk_departments_name UNIQUE (name);

-- Employees: unique email and FK to Departments(department_id)
ALTER TABLE Employees
    ADD CONSTRAINT uk_employees_email UNIQUE (email),
    ADD CONSTRAINT fk_employees_department
        FOREIGN KEY (department) REFERENCES Departments (department_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT;
