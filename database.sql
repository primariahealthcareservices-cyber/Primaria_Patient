DROP DATABASE IF EXISTS primaria_patient;
CREATE DATABASE primaria_patient;
USE primaria_patient;

-- ============ AUTH TABLE ============
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('patient', 'doctor', 'staff', 'nutritionist', 'admin', 'superadmin') NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============ ROLE DETAIL TABLES ============
CREATE TABLE patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    dob DATE,
    gender ENUM('M', 'F', 'O'),
    blood_group VARCHAR(10),
    aadhar VARCHAR(20),
    occupation VARCHAR(100),
    referred_by VARCHAR(100),
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    address VARCHAR(255),
    insurance_provider VARCHAR(150),
    insurance_policy_no VARCHAR(100),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    specialization VARCHAR(150),
    qualification VARCHAR(150),
    department VARCHAR(100),
    license_no VARCHAR(100),
    years_experience INT,
    consultation_fee DECIMAL(10,2),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE nutritionists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    qualification VARCHAR(150),
    specialization VARCHAR(150),
    license_no VARCHAR(100),
    years_experience INT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    designation VARCHAR(150),
    department VARCHAR(100),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE staff (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    designation VARCHAR(150),
    department VARCHAR(100),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============ OPERATIONAL TABLES ============
CREATE TABLE appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    date DATETIME NOT NULL,
    reason VARCHAR(255),
    status ENUM('scheduled', 'completed', 'cancelled') DEFAULT 'scheduled',
    type ENUM('in-person', 'video', 'phone') DEFAULT 'in-person',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

CREATE TABLE medical_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_id INT,
    symptoms TEXT,
    diagnosis TEXT,
    notes TEXT,
    date DATE DEFAULT (CURRENT_DATE),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);

CREATE TABLE prescriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    medicines TEXT,
    instructions TEXT,
    date DATE DEFAULT (CURRENT_DATE),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

CREATE TABLE lab_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT,
    test_name VARCHAR(150),
    result TEXT,
    status ENUM('pending', 'completed') DEFAULT 'pending',
    file_url VARCHAR(255),
    date DATE DEFAULT (CURRENT_DATE),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
);

CREATE TABLE radiology_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT,
    scan_type VARCHAR(150),
    findings TEXT,
    status ENUM('pending', 'completed') DEFAULT 'pending',
    file_url VARCHAR(255),
    date DATE DEFAULT (CURRENT_DATE),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
);

CREATE TABLE diet_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    nutritionist_id INT,
    disease VARCHAR(100),
    time_slot VARCHAR(50),
    food_item VARCHAR(255),
    quantity VARCHAR(100),
    comments TEXT,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (nutritionist_id) REFERENCES nutritionists(id) ON DELETE SET NULL
);

CREATE TABLE vital_signs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    recorded_by INT,
    blood_pressure VARCHAR(20),
    heart_rate INT,
    blood_glucose FLOAT,
    bmi FLOAT,
    oxygen_saturation FLOAT,
    temperature FLOAT,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (recorded_by) REFERENCES doctors(id) ON DELETE SET NULL
);

CREATE TABLE invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT,
    description VARCHAR(255),
    amount DECIMAL(10,2),
    status ENUM('pending', 'paid') DEFAULT 'pending',
    date DATE DEFAULT (CURRENT_DATE),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(150),
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============ INDEXES ============
CREATE INDEX idx_patient_user ON patients(user_id);
CREATE INDEX idx_doctor_user ON doctors(user_id);
CREATE INDEX idx_nutritionist_user ON nutritionists(user_id);
CREATE INDEX idx_admin_user ON admins(user_id);
CREATE INDEX idx_staff_user ON staff(user_id);
CREATE INDEX idx_appointment_date ON appointments(date);
CREATE INDEX idx_appointment_patient ON appointments(patient_id);
CREATE INDEX idx_appointment_doctor ON appointments(doctor_id);


ALTER TABLE users
    ADD COLUMN profile_photo_url VARCHAR(255) AFTER phone;
ALTER TABLE patients
    ADD COLUMN marital_status ENUM('single','married','divorced','widowed') AFTER gender,
    ADD COLUMN nationality VARCHAR(50) DEFAULT 'Indian' AFTER marital_status,
    ADD COLUMN preferred_language VARCHAR(50) DEFAULT 'English' AFTER nationality,
    ADD COLUMN alternate_phone VARCHAR(20) AFTER emergency_contact_phone,
    ADD COLUMN city VARCHAR(100) AFTER address,
    ADD COLUMN state VARCHAR(100) AFTER city,
    ADD COLUMN pincode VARCHAR(10) AFTER state,
    ADD COLUMN height_cm FLOAT AFTER pincode,
    ADD COLUMN weight_kg FLOAT AFTER height_cm,
    ADD COLUMN smoking_status ENUM('never','former','current') DEFAULT 'never' AFTER weight_kg,
    ADD COLUMN alcohol_use ENUM('never','occasional','regular') DEFAULT 'never' AFTER smoking_status,
    ADD COLUMN organ_donor BOOLEAN DEFAULT FALSE AFTER alcohol_use,
    ADD COLUMN preferred_contact_method ENUM('email','sms','call','whatsapp') DEFAULT 'email' AFTER organ_donor,
    ADD COLUMN email_notifications_enabled BOOLEAN DEFAULT TRUE AFTER preferred_contact_method,
    ADD COLUMN sms_notifications_enabled BOOLEAN DEFAULT TRUE AFTER email_notifications_enabled,
    ADD COLUMN id_proof_type ENUM('aadhar','pan','passport','voter_id','driving_license') DEFAULT 'aadhar' AFTER aadhar,
    ADD COLUMN insurance_expiry DATE AFTER insurance_policy_no,
    ADD COLUMN insurance_coverage_amount DECIMAL(12,2) AFTER insurance_expiry;

CREATE TABLE IF NOT EXISTS emergency_contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    relationship VARCHAR(50),
    phone VARCHAR(20) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS patient_allergies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    allergen VARCHAR(150) NOT NULL,
    reaction VARCHAR(255),
    severity ENUM('mild','moderate','severe') DEFAULT 'mild',
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS patient_medical_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    category ENUM('chronic_condition','past_surgery','family_history') NOT NULL,
    description VARCHAR(255) NOT NULL,
    date_occurred DATE,
    notes TEXT,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS patient_documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    document_type ENUM('aadhar','pan','passport','voter_id','driving_license','insurance_card','other') NOT NULL,
    file_url VARCHAR(255) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS family_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    relationship VARCHAR(50),
    dob DATE,
    gender ENUM('M','F','O'),
    linked_patient_id INT,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (linked_patient_id) REFERENCES patients(id) ON DELETE SET NULL
);
-- ===================================================
-- USERS  (password for ALL accounts below is: password123)
-- This is a genuine Werkzeug pbkdf2:sha256 hash — check_password_hash() can read it.
-- ===================================================
INSERT INTO users (email, password_hash, role, full_name, phone) VALUES
('superadmin@primaria.com','pbkdf2:sha256:1000000$QiFnCRDKbZbd3ptg$c93edf59261e6d26ed562cd32063b852a5ffcdc86f98597a28a9a4a1f3692327','superadmin','Super Admin','9000000001'),
('admin@primaria.com','pbkdf2:sha256:1000000$QiFnCRDKbZbd3ptg$c93edf59261e6d26ed562cd32063b852a5ffcdc86f98597a28a9a4a1f3692327','admin','Hospital Admin','9000000002'),
('staff1@primaria.com','pbkdf2:sha256:1000000$QiFnCRDKbZbd3ptg$c93edf59261e6d26ed562cd32063b852a5ffcdc86f98597a28a9a4a1f3692327','staff','Reception Staff','9000000003'),
('doctor1@primaria.com','pbkdf2:sha256:1000000$QiFnCRDKbZbd3ptg$c93edf59261e6d26ed562cd32063b852a5ffcdc86f98597a28a9a4a1f3692327','doctor','Dr. Raj Kumar','9000000004'),
('doctor2@primaria.com','pbkdf2:sha256:1000000$QiFnCRDKbZbd3ptg$c93edf59261e6d26ed562cd32063b852a5ffcdc86f98597a28a9a4a1f3692327','doctor','Dr. Priya Sharma','9000000005'),
('nutritionist@primaria.com','pbkdf2:sha256:1000000$QiFnCRDKbZbd3ptg$c93edf59261e6d26ed562cd32063b852a5ffcdc86f98597a28a9a4a1f3692327','nutritionist','Anjali Nutritionist','9000000006'),
('patient1@gmail.com','pbkdf2:sha256:1000000$QiFnCRDKbZbd3ptg$c93edf59261e6d26ed562cd32063b852a5ffcdc86f98597a28a9a4a1f3692327','patient','Ramesh Kumar','9000000007'),
('patient2@gmail.com','pbkdf2:sha256:1000000$QiFnCRDKbZbd3ptg$c93edf59261e6d26ed562cd32063b852a5ffcdc86f98597a28a9a4a1f3692327','patient','Sita Devi','9000000008'),
('patient3@gmail.com','pbkdf2:sha256:1000000$QiFnCRDKbZbd3ptg$c93edf59261e6d26ed562cd32063b852a5ffcdc86f98597a28a9a4a1f3692327','patient','Rahul Sharma','9000000009');

-- ===================================================
-- ADMINS
-- ===================================================
INSERT INTO admins (user_id, designation, department) VALUES
(1,'Super Administrator','Management'),
(2,'Hospital Administrator','Administration');

-- ===================================================
-- STAFF
-- ===================================================
INSERT INTO staff (user_id, designation, department) VALUES
(3,'Receptionist','Front Desk');

-- ===================================================
-- DOCTORS
-- ===================================================
INSERT INTO doctors (user_id, specialization, qualification, department, license_no, years_experience, consultation_fee) VALUES
(4,'Cardiologist','MBBS, MD Cardiology','Cardiology','DOC1001',10,800),
(5,'General Physician','MBBS','General Medicine','DOC1002',7,500);

-- ===================================================
-- NUTRITIONISTS
-- ===================================================
INSERT INTO nutritionists (user_id, qualification, specialization, license_no, years_experience) VALUES
(6,'M.Sc Nutrition','Clinical Nutrition','NUT1001',6);

-- ===================================================
-- PATIENTS
-- ===================================================
INSERT INTO patients
(user_id, dob, gender, blood_group, aadhar, occupation, referred_by,
 emergency_contact_name, emergency_contact_phone, address,
 insurance_provider, insurance_policy_no)
VALUES
(7,'1998-04-10','M','O+','123456789012','Software Engineer','Google',
 'Lakshmi','9876543210','Hyderabad','Star Health','SH12345'),
(8,'1995-11-20','F','A+','223456789012','Teacher','Friend',
 'Ravi','9876543211','Vijayawada','HDFC Ergo','HD23456'),
(9,'2000-01-15','M','B+','323456789012','Student','Online',
 'Suresh','9876543212','Guntur','ICICI Lombard','IC34567');

-- ===================================================
-- APPOINTMENTS
-- (patient_id/doctor_id below refer to patients.id / doctors.id, which are 1,2,3 / 1,2)
-- ===================================================
INSERT INTO appointments (patient_id, doctor_id, date, reason, status, type) VALUES
(1,1,'2026-07-15 10:00:00','Chest Pain','scheduled','in-person'),
(2,2,'2026-07-16 11:00:00','Fever','completed','video'),
(3,2,'2026-07-17 14:00:00','Headache','scheduled','phone');

-- ===================================================
-- MEDICAL RECORDS
-- ===================================================
INSERT INTO medical_records (patient_id, doctor_id, appointment_id, symptoms, diagnosis, notes) VALUES
(1,1,1,'Chest Pain, Sweating','Heart Blockage','Needs ECG'),
(2,2,2,'High Fever','Viral Fever','Drink Water'),
(3,2,3,'Migraine','Migraine','Take Rest');

-- ===================================================
-- PRESCRIPTIONS
-- ===================================================
INSERT INTO prescriptions (patient_id, doctor_id, medicines, instructions) VALUES
(1,1,'[{"name":"Aspirin"},{"name":"Atorvastatin"}]','Twice Daily'),
(2,2,'[{"name":"Paracetamol"}]','After Food'),
(3,2,'[{"name":"Dolo 650"}]','Three Days');

-- ===================================================
-- LAB REPORTS
-- ===================================================
INSERT INTO lab_reports (patient_id, doctor_id, test_name, result, status, file_url) VALUES
(1,1,'Blood Test','Normal','completed','uploads/blood1.pdf'),
(2,2,'CBC',NULL,'pending',NULL),
(3,2,'Blood Sugar','110 mg/dL','completed','uploads/sugar.pdf');

-- ===================================================
-- RADIOLOGY REPORTS
-- ===================================================
INSERT INTO radiology_reports (patient_id, doctor_id, scan_type, findings, status, file_url) VALUES
(1,1,'Chest X-Ray','Normal','completed','uploads/xray1.pdf'),
(2,2,'CT Scan',NULL,'pending',NULL),
(3,2,'MRI Brain','Normal','completed','uploads/mri.pdf');

-- ===================================================
-- DIET PLANS
-- ===================================================
INSERT INTO diet_plans (patient_id, nutritionist_id, disease, time_slot, food_item, quantity, comments) VALUES
(1,1,'Heart Disease','Breakfast','Oats','1 Bowl','Low Salt'),
(1,1,'Heart Disease','Lunch','Brown Rice','1 Cup','No Oil'),
(2,1,'Diabetes','Dinner','Vegetable Soup','1 Bowl','No Sugar'),
(3,1,'Obesity','Breakfast','Fruits','200g','Daily');

-- ===================================================
-- VITAL SIGNS
-- ===================================================
INSERT INTO vital_signs (patient_id, recorded_by, blood_pressure, heart_rate, blood_glucose, bmi, oxygen_saturation, temperature) VALUES
(1,1,'120/80',72,98,24.1,99,98.4),
(2,2,'130/85',80,105,25,98,99.2),
(3,2,'118/78',74,95,22,99,98.6);

-- ===================================================
-- INVOICES
-- ===================================================
INSERT INTO invoices (patient_id, description, amount, status) VALUES
(1,'Cardiology Consultation',1500,'paid'),
(2,'Blood Test',800,'pending'),
(3,'General Consultation',500,'paid');

-- ===================================================
-- NOTIFICATIONS
-- ===================================================
INSERT INTO notifications (user_id, title, message, is_read) VALUES
(7,'Appointment Booked','Your appointment has been confirmed.',0),
(8,'Lab Report','Your lab report is ready.',1),
(4,'New Appointment','You have a new appointment.',0),
(6,'Diet Plan Assigned','New patient assigned.',0);

UPDATE prescriptions SET medicines = '[{"name":"Aspirin","dosage":"75mg","frequency":"Once daily","duration":"30 days"},{"name":"Atorvastatin","dosage":"10mg","frequency":"Once daily","duration":"30 days"}]' WHERE id = 1;
UPDATE prescriptions SET medicines = '[{"name":"Paracetamol","dosage":"500mg","frequency":"Every 6 hours","duration":"3 days"}]' WHERE id = 2;
UPDATE prescriptions SET medicines = '[{"name":"Dolo 650","dosage":"650mg","frequency":"Twice daily","duration":"3 days"}]' WHERE id = 3;

INSERT INTO diet_plans (patient_id, nutritionist_id, disease, time_slot, food_item, quantity, comments)
VALUES 
(1, 1, 'Heart Disease', 'Snack', 'Walnuts', '1 Handful', 'Unsalted'),
(1, 1, 'Heart Disease', 'Dinner', 'Grilled Salmon', '150g', 'Rich in Omega-3'),
(1, 1, 'Heart Disease', 'Bedtime', 'Warm Skimmed Milk', '1 Glass', 'No Sugar'),
(1, 1, 'Heart Disease', 'Breakfast', 'Egg Whites', '2 Nos', 'Boiled'),
(1, 1, 'Heart Disease', 'Lunch', 'Mixed Vegetable Salad', '1 Large Bowl', 'Olive oil dressing'),
(1, 1, 'Heart Disease', 'Snack', 'Green Tea', '1 Cup', 'Antioxidant rich');

INSERT INTO invoices (patient_id, description, amount, status, date)
VALUES 
(1, 'Blood Profile Test (Lipid & CBC)', 1200.00, 'paid', '2026-07-08'),
(1, 'Electrocardiogram (ECG)', 800.00, 'paid', '2026-07-09'),
(1, 'Dietitian Consultation Fee', 500.00, 'paid', '2026-07-09'),
(1, 'Echocardiogram (ECHO)', 3500.00, 'pending', '2026-07-10'),
(1, 'Pharmacy - Cardiac Medications', 2450.50, 'paid', '2026-07-10'),
(1, 'Follow-up Cardiology Visit', 1000.00, 'pending', '2026-07-10');

INSERT INTO radiology_reports (patient_id, doctor_id, scan_type, findings, status, file_url, date)
VALUES 
(1, 1, 'CT Calcium Scoring', 'Mild calcification observed in left anterior descending artery.', 'completed', 'uploads/ct_calcium_01.pdf', '2026-07-08'),
(1, 1, 'Echocardiogram (ECHO)', 'Left ventricular ejection fraction at 55%. Normal valvular structure.', 'completed', 'uploads/echo_report_12.pdf', '2026-07-09'),
(1, 1, 'Carotid Ultrasound', 'No significant plaque or stenosis detected in carotid arteries.', 'completed', 'uploads/carotid_ultra.pdf', '2026-07-09'),
(1, 1, 'Cardiac MRI', 'Images captured. Pending formal review by senior radiologist.', 'pending', NULL, '2026-07-10'),
(1, 1, 'Abdominal Ultrasound', 'Normal size and echotexture of liver, kidneys, and spleen.', 'completed', 'uploads/abd_ultra_55.pdf', '2026-07-10'),
(1, 1, 'Myocardial Perfusion Scan', 'Stress test scheduled. Report generation awaited.', 'pending', NULL, '2026-07-10');

INSERT INTO lab_reports (patient_id, doctor_id, test_name, result, status, file_url, date)
VALUES 
(1, 1, 'Lipid Profile', 'Total Cholesterol: 210 mg/dL (High), HDL: 42 mg/dL, LDL: 135 mg/dL', 'completed', 'uploads/lipid_report.pdf', '2026-07-08'),
(1, 1, 'HbA1c (Glycated Haemoglobin)', '6.1% - Prediabetic range', 'completed', 'uploads/hba1c_02.pdf', '2026-07-08'),
(1, 1, 'Kidney Function Test (KFT)', 'Serum Creatinine: 0.9 mg/dL, Blood Urea: 24 mg/dL (Normal)', 'completed', 'uploads/kft_pat1.pdf', '2026-07-09'),
(1, 1, 'Liver Function Test (LFT)', 'SGOT: 28 U/L, SGPT: 32 U/L (Normal)', 'completed', 'uploads/lft_pat1.pdf', '2026-07-09'),
(1, 1, 'Thyroid Profile (T3, T4, TSH)', 'TSH: 2.4 uIU/mL (Normal)', 'completed', 'uploads/tsh_report.pdf', '2026-07-09'),
(1, 1, 'Serum Electrolytes', 'Sodium: 139 mEq/L, Potassium: 4.1 mEq/L', 'completed', 'uploads/electrolytes.pdf', '2026-07-10'),
(1, 1, 'Cardiac Troponin I (cTnI)', 'Sample collected. Processing in pathology lab.', 'pending', NULL, '2026-07-10'),
(1, 1, 'Vitamin D3 & B12 Panel', 'Awaiting laboratory analyzer results.', 'pending', NULL, '2026-07-10');

INSERT INTO prescriptions (patient_id, doctor_id, medicines, instructions, date)
VALUES 
(1, 1, '[{"name":"Metoprolol"},{"name":"Clopidogrel"}]', 'Take once daily after breakfast. Do not crush.', '2026-07-08'),
(1, 1, '[{"name":"Ramipril"}]', 'Take once daily at bedtime. Monitor blood pressure weekly.', '2026-07-09'),
(1, 1, '[{"name":"Metformin"},{"name":"Glimepiride"}]', 'Take twice daily before meals (Breakfast and Dinner).', '2026-07-09'),
(1, 1, '[{"name":"Multivitamin"},{"name":"Omega-3 Fish Oil"}]', 'Take once daily after lunch.', '2026-07-10'),
(1, 1, '[{"name":"Pantoprazole"}]', 'Take once daily in the morning, 30 minutes before breakfast.', '2026-07-10'),
(1, 1, '[{"name":"Nitroglycerin (as needed)"}]', 'Place under tongue during acute chest pain. Call emergency immediately if pain persists.', '2026-07-10');

INSERT INTO vital_signs (patient_id, recorded_by, blood_pressure, heart_rate, blood_glucose, bmi, oxygen_saturation, temperature, date)
VALUES 
(1, 1, '130/85', 78, 145.2, 26.4, 98.0, 98.6, '2026-07-08 09:30:00'),
(1, 1, '128/82', 74, 110.5, 26.4, 99.0, 98.4, '2026-07-08 17:15:00'),
(1, 1, '135/88', 82, 160.0, 26.3, 97.5, 99.1, '2026-07-09 08:00:00'),
(1, 1, '122/80', 71, 115.3, 26.3, 98.5, 98.2, '2026-07-09 20:00:00'),
(1, 1, '140/90', 85, 165.8, 26.3, 96.8, 98.9, '2026-07-10 07:30:00'),
(1, 1, '125/82', 76, 122.0, 26.2, 98.2, 98.5, '2026-07-10 13:00:00'),
(1, 1, '120/78', 72, 108.4, 26.2, 99.0, 98.1, '2026-07-10 18:45:00');



USE primaria_patient;

-- ============ APPOINTMENTS: check-in / token tracking ============
ALTER TABLE appointments
    ADD COLUMN check_in_status ENUM('not_arrived','checked_in','in_consultation','completed')
        DEFAULT 'not_arrived' AFTER type,
    ADD COLUMN token_no INT AFTER check_in_status,
    ADD COLUMN checked_in_at DATETIME AFTER token_no,
    ADD COLUMN checked_out_at DATETIME AFTER checked_in_at;

CREATE INDEX idx_appointment_checkin ON appointments(check_in_status);

-- ============ ADMISSIONS ============
CREATE TABLE IF NOT EXISTS admissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT,
    ward VARCHAR(100),
    bed VARCHAR(50),
    reason VARCHAR(255),
    notes TEXT,
    admission_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    status ENUM('admitted','discharged') DEFAULT 'admitted',
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
);

-- ============ DISCHARGES ============
CREATE TABLE IF NOT EXISTS discharges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    admission_id INT NOT NULL UNIQUE,
    discharge_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    summary TEXT,
    final_bill_amount DECIMAL(10,2),
    payment_cleared BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE CASCADE
);

CREATE INDEX idx_admission_patient ON admissions(patient_id);
CREATE INDEX idx_admission_status ON admissions(status);