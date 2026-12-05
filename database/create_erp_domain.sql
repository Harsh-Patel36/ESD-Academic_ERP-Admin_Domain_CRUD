-- ============================================================================
-- CSE 513-B (Enterprise Software Development) - Academic ERP
-- Topic 5.1: Student Domain CRUD
-- Script 1: create_erp_domain.sql (DDL - Table Definitions)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS academic_erp
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE academic_erp;

-- 1. Domains Table
CREATE TABLE IF NOT EXISTS Domains (
    domain_id      INT          NOT NULL AUTO_INCREMENT,
    program        VARCHAR(100) NOT NULL,
    batch          VARCHAR(20)  NOT NULL,
    capacity       INT          NOT NULL,
    qualification  VARCHAR(150) NOT NULL,
    CONSTRAINT pk_domains PRIMARY KEY (domain_id)
) ENGINE=InnoDB;

-- 2. Students Table
CREATE TABLE IF NOT EXISTS Students (
    student_id       INT           NOT NULL AUTO_INCREMENT,
    roll_number      VARCHAR(30)   NOT NULL,
    first_name       VARCHAR(50)   NOT NULL,
    last_name        VARCHAR(50)   NULL,
    email            VARCHAR(100)  NOT NULL,
    photograph_path  VARCHAR(255)  NULL,
    cgpa             DECIMAL(4,2)  NULL,
    total_credits    INT           NULL,
    graduation_year  INT           NULL,
    domain           INT           NOT NULL,
    CONSTRAINT pk_students PRIMARY KEY (student_id)
) ENGINE=InnoDB;

-- 3. Departments Table
CREATE TABLE IF NOT EXISTS Departments (
    department_id  INT          NOT NULL AUTO_INCREMENT,
    name           VARCHAR(100) NOT NULL,
    capacity       INT          NULL,
    CONSTRAINT pk_departments PRIMARY KEY (department_id)
) ENGINE=InnoDB;

-- 4. Employees Table
CREATE TABLE IF NOT EXISTS Employees (
    employee_id      INT           NOT NULL AUTO_INCREMENT,
    first_name       VARCHAR(50)   NOT NULL,
    last_name        VARCHAR(50)   NULL,
    email            VARCHAR(100)  NOT NULL,
    title            VARCHAR(100)  NULL,
    photograph_path  VARCHAR(255)  NULL,
    department       INT           NOT NULL,
    CONSTRAINT pk_employees PRIMARY KEY (employee_id)
) ENGINE=InnoDB;
