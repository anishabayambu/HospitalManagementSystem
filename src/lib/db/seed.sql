-- ============================================================================
-- Meridian HMS — Seed data
-- Run AFTER schema.sql:  mysql -u <user> -p meridian_hms < src/lib/db/seed.sql
-- Default login for every seeded user: password "Password123!"
-- Password hash below is bcrypt(10) of "Password123!"
-- ============================================================================

USE meridian_hms;

-- Departments -----------------------------------------------------------
INSERT INTO departments (name, description, floor) VALUES
('Cardiology', 'Heart and cardiovascular care', '3rd Floor'),
('Neurology', 'Brain and nervous system', '4th Floor'),
('Orthopedics', 'Bones, joints and muscles', '2nd Floor'),
('Pediatrics', 'Child healthcare', '1st Floor'),
('General Medicine', 'Primary and internal medicine', 'Ground Floor'),
('Emergency', 'Trauma and emergency care', 'Ground Floor');

-- Users (1 admin, doctors, receptionist, pharmacist) --------------------
-- password_hash = bcrypt hash of "Password123!"
INSERT INTO users (id, name, email, password_hash, role, phone, avatar_color) VALUES
(UUID(), 'Amelia Frost', 'admin@meridian.hms', '$2b$10$bOMk6CQq7n832hXX4JkVmeFDz2Hu3tkyVXRNz2JZrLuz8xndMODc6', 'ADMIN', '+1-202-555-0101', '#0F6E71'),
(UUID(), 'Dr. Naveen Rao', 'n.rao@meridian.hms', '$2b$10$bOMk6CQq7n832hXX4JkVmeFDz2Hu3tkyVXRNz2JZrLuz8xndMODc6', 'DOCTOR', '+1-202-555-0110', '#2E86AB'),
(UUID(), 'Dr. Elena Cross', 'e.cross@meridian.hms', '$2b$10$bOMk6CQq7n832hXX4JkVmeFDz2Hu3tkyVXRNz2JZrLuz8xndMODc6', 'DOCTOR', '+1-202-555-0111', '#2F9E68'),
(UUID(), 'Priya Shah', 'p.shah@meridian.hms', '$2b$10$bOMk6CQq7n832hXX4JkVmeFDz2Hu3tkyVXRNz2JZrLuz8xndMODc6', 'RECEPTIONIST', '+1-202-555-0120', '#C98A1F'),
(UUID(), 'Marco Diaz', 'm.diaz@meridian.hms', '$2b$10$bOMk6CQq7n832hXX4JkVmeFDz2Hu3tkyVXRNz2JZrLuz8xndMODc6', 'PHARMACIST', '+1-202-555-0130', '#E4572E');

-- Doctors -----------------------------------------------------------------
INSERT INTO doctors (doctor_code, name, specialization, department_id, email, phone, experience_years, consultation_fee, qualification, availability_days, status) VALUES
('DOC-0001', 'Dr. Naveen Rao', 'Cardiologist', 1, 'n.rao@meridian.hms', '+1-202-555-0110', 14, 180.00, 'MD, DM Cardiology', 'Mon,Tue,Wed,Thu,Fri', 'ACTIVE'),
('DOC-0002', 'Dr. Elena Cross', 'Neurologist', 2, 'e.cross@meridian.hms', '+1-202-555-0111', 9, 200.00, 'MD, DM Neurology', 'Mon,Wed,Fri', 'ACTIVE'),
('DOC-0003', 'Dr. Hassan Malik', 'Orthopedic Surgeon', 3, 'h.malik@meridian.hms', '+1-202-555-0112', 11, 160.00, 'MS Orthopedics', 'Tue,Wed,Thu,Fri,Sat', 'ACTIVE'),
('DOC-0004', 'Dr. Grace Kim', 'Pediatrician', 4, 'g.kim@meridian.hms', '+1-202-555-0113', 7, 120.00, 'MD Pediatrics', 'Mon,Tue,Thu,Fri', 'ACTIVE'),
('DOC-0005', 'Dr. Owen Bennett', 'General Physician', 5, 'o.bennett@meridian.hms', '+1-202-555-0114', 5, 90.00, 'MBBS, MD', 'Mon,Tue,Wed,Thu,Fri,Sat', 'ACTIVE'),
('DOC-0006', 'Dr. Sofia Almeida', 'Emergency Medicine', 6, 's.almeida@meridian.hms', '+1-202-555-0115', 8, 140.00, 'MD Emergency Medicine', 'Mon,Tue,Wed,Thu,Fri,Sat,Sun', 'ON_LEAVE');

-- Wards & Beds --------------------------------------------------------------
INSERT INTO wards (name, type, floor) VALUES
('General Ward A', 'GENERAL', '1st Floor'),
('ICU', 'ICU', '3rd Floor'),
('Maternity Ward', 'MATERNITY', '2nd Floor'),
('Pediatric Ward', 'PEDIATRIC', '1st Floor');

INSERT INTO beds (ward_id, bed_number, status, daily_rate) VALUES
(1,'A-01','OCCUPIED',120), (1,'A-02','AVAILABLE',120), (1,'A-03','AVAILABLE',120), (1,'A-04','MAINTENANCE',120),
(2,'ICU-01','OCCUPIED',450), (2,'ICU-02','AVAILABLE',450), (2,'ICU-03','OCCUPIED',450),
(3,'M-01','AVAILABLE',200), (3,'M-02','OCCUPIED',200),
(4,'P-01','AVAILABLE',150), (4,'P-02','AVAILABLE',150);

-- Patients --------------------------------------------------------------
INSERT INTO patients (mrn, name, date_of_birth, gender, blood_group, phone, email, address, emergency_contact_name, emergency_contact_phone, allergies, chronic_conditions, status) VALUES
('MRN-00001','Ethan Walker','1985-04-12','MALE','O+','+1-202-555-0201','ethan.walker@mail.com','221 Baker St, Springfield','Lena Walker','+1-202-555-0301','Penicillin', NULL, 'ADMITTED'),
('MRN-00002','Isabella Torres','1992-09-03','FEMALE','A+','+1-202-555-0202','isabella.t@mail.com','44 Willow Ave, Springfield','Carlos Torres','+1-202-555-0302', NULL, 'Asthma', 'ACTIVE'),
('MRN-00003','Liam Carter','1978-01-22','MALE','B-','+1-202-555-0203','liam.carter@mail.com','9 Oakwood Dr, Springfield', NULL, NULL, NULL, 'Hypertension', 'ACTIVE'),
('MRN-00004','Mia Johnson','2001-07-30','FEMALE','AB+','+1-202-555-0204','mia.j@mail.com','12 Elm St, Springfield','Anna Johnson','+1-202-555-0304', 'Peanuts', NULL, 'ADMITTED'),
('MRN-00005','Noah Brooks','1966-11-14','MALE','O-','+1-202-555-0205', NULL,'78 Cedar Ln, Springfield','Ruth Brooks','+1-202-555-0305', NULL, 'Type 2 Diabetes', 'ACTIVE'),
('MRN-00006','Ava Mitchell','1995-03-08','FEMALE','A-','+1-202-555-0206','ava.m@mail.com','3 Pine St, Springfield', NULL, NULL, NULL, NULL, 'ACTIVE'),
('MRN-00007','Lucas Reyes','2015-06-19','MALE','B+','+1-202-555-0207', NULL,'56 Birch Rd, Springfield','Sofia Reyes','+1-202-555-0307', NULL, NULL, 'ADMITTED'),
('MRN-00008','Chloe Bennett','1988-12-25','FEMALE','O+','+1-202-555-0208','chloe.b@mail.com','19 Maple Ct, Springfield', NULL, NULL, 'Latex', NULL, 'ACTIVE');

-- Admissions (link to occupied beds) ------------------------------------
INSERT INTO admissions (patient_id, doctor_id, bed_id, admit_date, diagnosis, notes, status) VALUES
(1, 1, 1, NOW() - INTERVAL 2 DAY, 'Acute myocardial infarction, stabilized', 'Continuous ECG monitoring', 'ADMITTED'),
(4, 3, 5, NOW() - INTERVAL 4 DAY, 'Post-operative recovery, hip fracture', 'Physiotherapy scheduled daily', 'ADMITTED'),
(7, 4, 7, NOW() - INTERVAL 1 DAY, 'Severe bronchiolitis', 'On nebulizer treatment', 'ADMITTED');

-- Appointments ------------------------------------------------------------
INSERT INTO appointments (patient_id, doctor_id, department_id, appointment_date, appointment_time, reason, status) VALUES
(2, 1, 1, CURDATE(), '09:30:00', 'Follow-up chest pain evaluation', 'CONFIRMED'),
(3, 5, 5, CURDATE(), '10:00:00', 'Routine hypertension check', 'SCHEDULED'),
(5, 1, 1, CURDATE(), '11:15:00', 'Diabetes and cardiac risk review', 'SCHEDULED'),
(6, 2, 2, CURDATE(), '14:00:00', 'Recurring migraines', 'SCHEDULED'),
(8, 3, 3, CURDATE() + INTERVAL 1 DAY, '09:00:00', 'Knee pain assessment', 'SCHEDULED'),
(2, 5, 5, CURDATE() - INTERVAL 3 DAY, '10:30:00', 'General checkup', 'COMPLETED'),
(3, 1, 1, CURDATE() - INTERVAL 5 DAY, '15:00:00', 'Chest pain, first visit', 'COMPLETED'),
(6, 4, 4, CURDATE() - INTERVAL 1 DAY, '09:45:00', 'Child wellness visit', 'NO_SHOW');

-- Medicines -----------------------------------------------------------------
INSERT INTO medicines (sku, name, category, manufacturer, unit, stock_quantity, reorder_level, unit_price, expiry_date) VALUES
('MED-00001','Amoxicillin 500mg','Antibiotic','PharmaCorp','capsule', 320, 50, 0.35, '2027-06-30'),
('MED-00002','Paracetamol 500mg','Analgesic','Reliant Pharma','tablet', 18, 50, 0.05, '2027-01-15'),
('MED-00003','Atorvastatin 20mg','Statin','Cardia Labs','tablet', 140, 30, 0.42, '2026-11-01'),
('MED-00004','Salbutamol Inhaler','Bronchodilator','RespirCare','inhaler', 45, 15, 8.90, '2027-03-20'),
('MED-00005','Metformin 500mg','Antidiabetic','GlucoHealth','tablet', 12, 40, 0.12, '2026-09-10'),
('MED-00006','Losartan 50mg','Antihypertensive','Cardia Labs','tablet', 200, 40, 0.28, '2027-08-05'),
('MED-00007','Ibuprofen 400mg','NSAID','Reliant Pharma','tablet', 8, 30, 0.08, '2026-12-01'),
('MED-00008','Insulin Glargine','Antidiabetic','GlucoHealth','vial', 60, 20, 24.50, '2026-10-18');

-- Prescriptions ---------------------------------------------------------
INSERT INTO prescriptions (patient_id, doctor_id, admission_id, medicine_id, dosage, frequency, duration_days, notes) VALUES
(1, 1, 1, 3, '20mg', 'Once daily at night', 30, 'Monitor liver enzymes'),
(1, 1, 1, 6, '50mg', 'Once daily', 30, NULL),
(7, 4, 3, 4, '2 puffs', 'Every 6 hours as needed', 7, 'Reassess after 3 days');

-- Invoices ------------------------------------------------------------------
INSERT INTO invoices (invoice_number, patient_id, appointment_id, admission_id, issue_date, due_date, subtotal, tax_amount, discount_amount, total_amount, amount_paid, status, payment_method) VALUES
('INV-000001', 2, 6, NULL, CURDATE() - INTERVAL 3 DAY, CURDATE() + INTERVAL 11 DAY, 90.00, 7.20, 0.00, 97.20, 97.20, 'PAID', 'CARD'),
('INV-000002', 3, 7, NULL, CURDATE() - INTERVAL 5 DAY, CURDATE() + INTERVAL 9 DAY, 180.00, 14.40, 10.00, 184.40, 0.00, 'PENDING', NULL),
('INV-000003', 1, NULL, 1, CURDATE() - INTERVAL 1 DAY, CURDATE() + INTERVAL 13 DAY, 1240.00, 99.20, 0.00, 1339.20, 500.00, 'PARTIALLY_PAID', 'CASH'),
('INV-000004', 4, NULL, 2, CURDATE() - INTERVAL 2 DAY, CURDATE() - INTERVAL 1 DAY, 2100.00, 168.00, 100.00, 2168.00, 0.00, 'OVERDUE', NULL);

INSERT INTO invoice_items (invoice_id, description, category, quantity, unit_price) VALUES
(1, 'Cardiology consultation', 'CONSULTATION', 1, 90.00),
(2, 'General physician consultation', 'CONSULTATION', 1, 90.00),
(2, 'Lipid panel lab test', 'LAB_TEST', 1, 90.00),
(3, 'ICU room charge (2 nights)', 'ROOM_CHARGE', 2, 450.00),
(3, 'Cardiology consultation', 'CONSULTATION', 1, 180.00),
(3, 'Atorvastatin 20mg', 'MEDICINE', 30, 0.42),
(3, 'Losartan 50mg', 'MEDICINE', 30, 0.28),
(4, 'General ward room charge (4 nights)', 'ROOM_CHARGE', 4, 450.00),
(4, 'Orthopedic surgery procedure', 'PROCEDURE', 1, 300.00);

-- Staff -----------------------------------------------------------------
INSERT INTO staff (staff_code, name, designation, department_id, phone, email, shift, joining_date, status) VALUES
('STF-0001', 'Priya Shah', 'Front Desk Receptionist', 5, '+1-202-555-0120', 'p.shah@meridian.hms', 'MORNING', '2022-03-01', 'ACTIVE'),
('STF-0002', 'Marco Diaz', 'Chief Pharmacist', 5, '+1-202-555-0130', 'm.diaz@meridian.hms', 'MORNING', '2021-07-15', 'ACTIVE'),
('STF-0003', 'Jenna Ford', 'Staff Nurse — ICU', 1, '+1-202-555-0140', 'j.ford@meridian.hms', 'NIGHT', '2023-01-10', 'ACTIVE'),
('STF-0004', 'Robert Klein', 'Lab Technician', 5, '+1-202-555-0141', 'r.klein@meridian.hms', 'EVENING', '2020-11-20', 'ON_LEAVE');
