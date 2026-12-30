-- Challenge FS-02: Internship Registration & Tracking Portal
-- MySQL 8.0+ Schema

CREATE DATABASE IF NOT EXISTS internship_portal
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE internship_portal;

CREATE TABLE IF NOT EXISTS applications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  application_id VARCHAR(32) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  college_name VARCHAR(180) NOT NULL,
  degree VARCHAR(80) NOT NULL,
  branch VARCHAR(100) NOT NULL,
  graduation_year SMALLINT UNSIGNED NOT NULL,
  cgpa DECIMAL(4, 2) NOT NULL,
  domain ENUM('Full Stack Development', 'Data Analytics', 'AI/ML') NOT NULL,
  resume_path VARCHAR(255) NOT NULL,
  status ENUM('Pending', 'Shortlisted', 'Selected', 'Rejected') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_applications_email (email),
  INDEX idx_applications_domain (domain),
  INDEX idx_applications_status (status),
  INDEX idx_applications_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
