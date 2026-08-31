-- ============================================================================
-- Meridian HMS — MySQL Schema
-- Run with:  mysql -u <user> -p < src/lib/db/schema.sql
-- Requires MySQL 8.0+ (uses CHECK constraints, JSON, generated columns)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS meridian_hms
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE meridian_hms;

SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- USERS  (login identities for every role in the system)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS users;
CREATE TABLE users (
  id              CHAR(36)      NOT NULL PRIMARY KEY DEFAULT (UUID()),
  name            VARCHAR(120)  NOT NULL,
  email           VARCHAR(160)  NOT NULL UNIQUE,
  password_hash   VARCHAR(255)  NOT NULL,
  role            ENUM('ADMIN','DOCTOR','RECEPTIONIST','PHARMACIST','NURSE') NOT NULL,
  phone           VARCHAR(30)   NULL,
  avatar_color    VARCHAR(7)    NOT NULL DEFAULT '#0F6E71',
  status          ENUM('ACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  last_login_at   DATETIME      NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- DEPARTMENTS
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS departments;
CREATE TABLE departments (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL UNIQUE,
  description   VARCHAR(255) NULL,
  floor         VARCHAR(20)  NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- DOCTORS
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS doctors;
CREATE TABLE doctors (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  user_id             CHAR(36)      NULL,
  doctor_code         VARCHAR(12)   NOT NULL UNIQUE,
  name                VARCHAR(120)  NOT NULL,
  specialization      VARCHAR(120)  NOT NULL,
  department_id       INT           NULL,
  email               VARCHAR(160)  NULL,
  phone               VARCHAR(30)   NULL,
  experience_years    SMALLINT      NOT NULL DEFAULT 0,
  consultation_fee    DECIMAL(10,2) NOT NULL DEFAULT 0,
  qualification        VARCHAR(255) NULL,
  availability_days   VARCHAR(60)   NOT NULL DEFAULT 'Mon,Tue,Wed,Thu,Fri',
  shift_start         TIME          NOT NULL DEFAULT '09:00:00',
  shift_end           TIME          NOT NULL DEFAULT '17:00:00',
  status              ENUM('ACTIVE','ON_LEAVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_doctors_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_doctors_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- PATIENTS
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS patients;
CREATE TABLE patients (
  id                      INT AUTO_INCREMENT PRIMARY KEY,
  mrn                     VARCHAR(14)   NOT NULL UNIQUE, -- Medical Record Number, e.g. MRN-00001
  name                    VARCHAR(120)  NOT NULL,
  date_of_birth           DATE          NOT NULL,
  gender                  ENUM('MALE','FEMALE','OTHER') NOT NULL,
  blood_group             ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-','UNKNOWN') NOT NULL DEFAULT 'UNKNOWN',
  phone                   VARCHAR(30)   NOT NULL,
  email                   VARCHAR(160)  NULL,
  address                 VARCHAR(255)  NULL,
  emergency_contact_name  VARCHAR(120)  NULL,
  emergency_contact_phone VARCHAR(30)   NULL,
  allergies               VARCHAR(255)  NULL,
  chronic_conditions      VARCHAR(255)  NULL,
  status                  ENUM('ACTIVE','ADMITTED','DISCHARGED') NOT NULL DEFAULT 'ACTIVE',
  created_at              DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at              DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX idx_patients_name ON patients(name);
CREATE INDEX idx_patients_phone ON patients(phone);

-- ----------------------------------------------------------------------------
-- APPOINTMENTS
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS appointments;
CREATE TABLE appointments (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  patient_id      INT           NOT NULL,
  doctor_id       INT           NOT NULL,
  department_id   INT           NULL,
  appointment_date DATE         NOT NULL,
  appointment_time TIME         NOT NULL,
  duration_minutes SMALLINT     NOT NULL DEFAULT 30,
  reason          VARCHAR(255)  NULL,
  status          ENUM('SCHEDULED','CONFIRMED','COMPLETED','CANCELLED','NO_SHOW') NOT NULL DEFAULT 'SCHEDULED',
  notes           TEXT          NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_appt_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_appt_doctor  FOREIGN KEY (doctor_id)  REFERENCES doctors(id)  ON DELETE CASCADE,
  CONSTRAINT fk_appt_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_appt_date ON appointments(appointment_date);
CREATE INDEX idx_appt_doctor_date ON appointments(doctor_id, appointment_date);

-- ----------------------------------------------------------------------------
-- WARDS & BEDS
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS wards;
CREATE TABLE wards (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(100) NOT NULL,
  type      ENUM('GENERAL','ICU','PEDIATRIC','MATERNITY','SURGICAL','EMERGENCY') NOT NULL DEFAULT 'GENERAL',
  floor     VARCHAR(20)  NULL,
  created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

DROP TABLE IF EXISTS beds;
CREATE TABLE beds (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  ward_id     INT NOT NULL,
  bed_number  VARCHAR(10) NOT NULL,
  status      ENUM('AVAILABLE','OCCUPIED','MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
  daily_rate  DECIMAL(10,2) NOT NULL DEFAULT 0,
  CONSTRAINT fk_beds_ward FOREIGN KEY (ward_id) REFERENCES wards(id) ON DELETE CASCADE,
  UNIQUE KEY uniq_ward_bed (ward_id, bed_number)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- ADMISSIONS
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS admissions;
CREATE TABLE admissions (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  patient_id    INT NOT NULL,
  doctor_id     INT NOT NULL,
  bed_id        INT NOT NULL,
  admit_date    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  discharge_date DATETIME NULL,
  diagnosis     VARCHAR(255) NOT NULL,
  notes         TEXT NULL,
  status        ENUM('ADMITTED','DISCHARGED') NOT NULL DEFAULT 'ADMITTED',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_adm_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_adm_doctor  FOREIGN KEY (doctor_id)  REFERENCES doctors(id)  ON DELETE CASCADE,
  CONSTRAINT fk_adm_bed     FOREIGN KEY (bed_id)     REFERENCES beds(id)     ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE INDEX idx_admissions_status ON admissions(status);

-- ----------------------------------------------------------------------------
-- PHARMACY / MEDICINE INVENTORY
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS medicines;
CREATE TABLE medicines (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  sku             VARCHAR(14)   NOT NULL UNIQUE,
  name            VARCHAR(150)  NOT NULL,
  category        VARCHAR(80)   NOT NULL,
  manufacturer    VARCHAR(120)  NULL,
  unit            VARCHAR(30)   NOT NULL DEFAULT 'tablet',
  stock_quantity  INT           NOT NULL DEFAULT 0,
  reorder_level   INT           NOT NULL DEFAULT 20,
  unit_price      DECIMAL(10,2) NOT NULL DEFAULT 0,
  expiry_date     DATE          NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX idx_medicines_name ON medicines(name);

-- ----------------------------------------------------------------------------
-- PRESCRIPTIONS
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS prescriptions;
CREATE TABLE prescriptions (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  patient_id      INT NOT NULL,
  doctor_id       INT NOT NULL,
  appointment_id  INT NULL,
  admission_id    INT NULL,
  medicine_id     INT NOT NULL,
  dosage          VARCHAR(60)  NOT NULL,
  frequency       VARCHAR(60)  NOT NULL,
  duration_days   SMALLINT     NOT NULL DEFAULT 5,
  notes           VARCHAR(255) NULL,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_presc_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_presc_doctor  FOREIGN KEY (doctor_id)  REFERENCES doctors(id)  ON DELETE CASCADE,
  CONSTRAINT fk_presc_appt    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
  CONSTRAINT fk_presc_adm     FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE SET NULL,
  CONSTRAINT fk_presc_med     FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- BILLING
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS invoices;
CREATE TABLE invoices (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  invoice_number  VARCHAR(16)   NOT NULL UNIQUE,
  patient_id      INT           NOT NULL,
  appointment_id  INT           NULL,
  admission_id    INT           NULL,
  issue_date      DATE          NOT NULL DEFAULT (CURRENT_DATE),
  due_date        DATE          NULL,
  subtotal        DECIMAL(10,2) NOT NULL DEFAULT 0,
  tax_amount      DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_amount    DECIMAL(10,2) NOT NULL DEFAULT 0,
  amount_paid     DECIMAL(10,2) NOT NULL DEFAULT 0,
  status          ENUM('PENDING','PARTIALLY_PAID','PAID','OVERDUE','CANCELLED') NOT NULL DEFAULT 'PENDING',
  payment_method  ENUM('CASH','CARD','INSURANCE','BANK_TRANSFER','ONLINE') NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_inv_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_inv_appt    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
  CONSTRAINT fk_inv_adm     FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE SET NULL
) ENGINE=InnoDB;

DROP TABLE IF EXISTS invoice_items;
CREATE TABLE invoice_items (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id   INT NOT NULL,
  description  VARCHAR(255) NOT NULL,
  category     ENUM('CONSULTATION','ROOM_CHARGE','MEDICINE','LAB_TEST','PROCEDURE','OTHER') NOT NULL DEFAULT 'OTHER',
  quantity     INT NOT NULL DEFAULT 1,
  unit_price   DECIMAL(10,2) NOT NULL DEFAULT 0,
  amount       DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  CONSTRAINT fk_item_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- STAFF (non-doctor hospital staff)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS staff;
CREATE TABLE staff (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         CHAR(36)     NULL,
  staff_code      VARCHAR(12)  NOT NULL UNIQUE,
  name            VARCHAR(120) NOT NULL,
  designation     VARCHAR(100) NOT NULL,
  department_id   INT          NULL,
  phone           VARCHAR(30)  NULL,
  email           VARCHAR(160) NULL,
  shift           ENUM('MORNING','EVENING','NIGHT') NOT NULL DEFAULT 'MORNING',
  joining_date    DATE         NOT NULL DEFAULT (CURRENT_DATE),
  status          ENUM('ACTIVE','ON_LEAVE','TERMINATED') NOT NULL DEFAULT 'ACTIVE',
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_staff_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_staff_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- ACTIVITY LOG (audit trail — who did what, for a "professional" system)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS activity_log;
CREATE TABLE activity_log (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id     CHAR(36)     NULL,
  action      VARCHAR(80)  NOT NULL,
  entity_type VARCHAR(40)  NOT NULL,
  entity_id   VARCHAR(40)  NULL,
  details     VARCHAR(255) NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_log_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;
