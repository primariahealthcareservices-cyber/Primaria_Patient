import json
from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(50), nullable=False)
    full_name = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(20))
    profile_photo_url = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'role': self.role,
            'full_name': self.full_name,
            'phone': self.phone,
            'profile_photo_url': self.profile_photo_url,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }

class Patient(db.Model):
    __tablename__ = 'patients'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    dob = db.Column(db.Date)
    gender = db.Column(db.String(1))
    marital_status = db.Column(db.String(20))
    nationality = db.Column(db.String(50), default='Indian')
    preferred_language = db.Column(db.String(50), default='English')
    blood_group = db.Column(db.String(10))
    aadhar = db.Column(db.String(20))
    id_proof_type = db.Column(db.String(20), default='aadhar')
    occupation = db.Column(db.String(100))
    referred_by = db.Column(db.String(100))
    emergency_contact_name = db.Column(db.String(100))
    emergency_contact_phone = db.Column(db.String(20))
    alternate_phone = db.Column(db.String(20))
    address = db.Column(db.String(255))
    city = db.Column(db.String(100))
    state = db.Column(db.String(100))
    pincode = db.Column(db.String(10))
    height_cm = db.Column(db.Float)
    weight_kg = db.Column(db.Float)
    smoking_status = db.Column(db.String(20), default='never')
    alcohol_use = db.Column(db.String(20), default='never')
    organ_donor = db.Column(db.Boolean, default=False)
    preferred_contact_method = db.Column(db.String(20), default='email')
    email_notifications_enabled = db.Column(db.Boolean, default=True)
    sms_notifications_enabled = db.Column(db.Boolean, default=True)
    insurance_provider = db.Column(db.String(150))
    insurance_policy_no = db.Column(db.String(100))
    insurance_expiry = db.Column(db.Date)
    insurance_coverage_amount = db.Column(db.Numeric(12, 2))

    user = db.relationship('User', backref='patient_profile')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.user.full_name if self.user else None,
            'email': self.user.email if self.user else None,
            'phone': self.user.phone if self.user else None,
            'profile_photo_url': self.user.profile_photo_url if self.user else None,
            'dob': self.dob.isoformat() if self.dob else None,
            'gender': self.gender,
            'marital_status': self.marital_status,
            'nationality': self.nationality,
            'preferred_language': self.preferred_language,
            'blood_group': self.blood_group,
            'aadhar': self.aadhar,
            'id_proof_type': self.id_proof_type,
            'occupation': self.occupation,
            'referred_by': self.referred_by,
            'emergency_contact_name': self.emergency_contact_name,
            'emergency_contact_phone': self.emergency_contact_phone,
            'alternate_phone': self.alternate_phone,
            'address': self.address,
            'city': self.city,
            'state': self.state,
            'pincode': self.pincode,
            'height_cm': self.height_cm,
            'weight_kg': self.weight_kg,
            'smoking_status': self.smoking_status,
            'alcohol_use': self.alcohol_use,
            'organ_donor': self.organ_donor,
            'preferred_contact_method': self.preferred_contact_method,
            'email_notifications_enabled': self.email_notifications_enabled,
            'sms_notifications_enabled': self.sms_notifications_enabled,
            'insurance_provider': self.insurance_provider,
            'insurance_policy_no': self.insurance_policy_no,
            'insurance_expiry': self.insurance_expiry.isoformat() if self.insurance_expiry else None,
            'insurance_coverage_amount': float(self.insurance_coverage_amount) if self.insurance_coverage_amount is not None else None,
        }


class Doctor(db.Model):
    __tablename__ = 'doctors'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    specialization = db.Column(db.String(150))
    qualification = db.Column(db.String(150))
    department = db.Column(db.String(100))
    license_no = db.Column(db.String(100))
    years_experience = db.Column(db.Integer)
    consultation_fee = db.Column(db.Numeric(10, 2))

    user = db.relationship('User', backref='doctor_profile')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.user.full_name if self.user else None,
            'email': self.user.email if self.user else None,
            'phone': self.user.phone if self.user else None,
            'specialization': self.specialization,
            'qualification': self.qualification,
            'department': self.department,
            'license_no': self.license_no,
            'years_experience': self.years_experience,
            'consultation_fee': float(self.consultation_fee) if self.consultation_fee is not None else None,
        }

class EmergencyContact(db.Model):
    __tablename__ = 'emergency_contacts'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    relationship = db.Column(db.String(50))
    phone = db.Column(db.String(20), nullable=False)
    is_primary = db.Column(db.Boolean, default=False)

    patient = db.relationship('Patient', backref='emergency_contacts')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'relationship': self.relationship,
            'phone': self.phone,
            'is_primary': self.is_primary,
        }


class PatientAllergy(db.Model):
    __tablename__ = 'patient_allergies'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    allergen = db.Column(db.String(150), nullable=False)
    reaction = db.Column(db.String(255))
    severity = db.Column(db.String(20), default='mild')

    patient = db.relationship('Patient', backref='allergies')

    def to_dict(self):
        return {
            'id': self.id,
            'allergen': self.allergen,
            'reaction': self.reaction,
            'severity': self.severity,
        }


class PatientMedicalHistory(db.Model):
    __tablename__ = 'patient_medical_history'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    category = db.Column(db.String(30), nullable=False)  # chronic_condition | past_surgery | family_history
    description = db.Column(db.String(255), nullable=False)
    date_occurred = db.Column(db.Date)
    notes = db.Column(db.Text)

    patient = db.relationship('Patient', backref='medical_history_entries')

    def to_dict(self):
        return {
            'id': self.id,
            'category': self.category,
            'description': self.description,
            'date_occurred': self.date_occurred.isoformat() if self.date_occurred else None,
            'notes': self.notes,
        }


class PatientDocument(db.Model):
    __tablename__ = 'patient_documents'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    document_type = db.Column(db.String(30), nullable=False)
    file_url = db.Column(db.String(255), nullable=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    patient = db.relationship('Patient', backref='documents')

    def to_dict(self):
        return {
            'id': self.id,
            'document_type': self.document_type,
            'file_url': self.file_url,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
        }


class FamilyMember(db.Model):
    __tablename__ = 'family_members'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    relationship = db.Column(db.String(50))
    dob = db.Column(db.Date)
    gender = db.Column(db.String(1))
    linked_patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'))

    patient = db.relationship('Patient', foreign_keys=[patient_id], backref='family_members')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'relationship': self.relationship,
            'dob': self.dob.isoformat() if self.dob else None,
            'gender': self.gender,
            'linked_patient_id': self.linked_patient_id,
        }

class Nutritionist(db.Model):
    __tablename__ = 'nutritionists'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    qualification = db.Column(db.String(150))
    specialization = db.Column(db.String(150))
    license_no = db.Column(db.String(100))
    years_experience = db.Column(db.Integer)

    user = db.relationship('User', backref='nutritionist_profile')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.user.full_name if self.user else None,
            'email': self.user.email if self.user else None,
            'phone': self.user.phone if self.user else None,
            'qualification': self.qualification,
            'specialization': self.specialization,
            'license_no': self.license_no,
            'years_experience': self.years_experience,
        }


class Admin(db.Model):
    __tablename__ = 'admins'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    designation = db.Column(db.String(150))
    department = db.Column(db.String(100))

    user = db.relationship('User', backref='admin_profile')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.user.full_name if self.user else None,
            'email': self.user.email if self.user else None,
            'role': self.user.role if self.user else None,
            'designation': self.designation,
            'department': self.department,
        }


class Appointment(db.Model):
    __tablename__ = 'appointments'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctors.id'), nullable=False)
    date = db.Column(db.DateTime, nullable=False)
    reason = db.Column(db.String(255))
    status = db.Column(db.String(20), default='scheduled')
    type = db.Column(db.String(20), default='in-person')
    check_in_status = db.Column(db.String(20), default='not_arrived')
    token_no = db.Column(db.Integer)
    checked_in_at = db.Column(db.DateTime)
    checked_out_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    patient = db.relationship('Patient', backref='appointments')
    doctor = db.relationship('Doctor', backref='appointments')

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'patient_name': self.patient.user.full_name if (self.patient and self.patient.user) else None,
            'patient_phone': self.patient.user.phone if (self.patient and self.patient.user) else None,
            'doctor_id': self.doctor_id,
            'doctor_name': self.doctor.user.full_name if (self.doctor and self.doctor.user) else None,
            'department': self.doctor.department if self.doctor else None,
            'date': self.date.isoformat() if self.date else None,
            'reason': self.reason,
            'status': self.status,
            'type': self.type,
            'check_in_status': self.check_in_status,
            'token_no': self.token_no,
            'checked_in_at': self.checked_in_at.isoformat() if self.checked_in_at else None,
            'checked_out_at': self.checked_out_at.isoformat() if self.checked_out_at else None,
        }


class MedicalRecord(db.Model):
    __tablename__ = 'medical_records'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctors.id'), nullable=False)
    appointment_id = db.Column(db.Integer, db.ForeignKey('appointments.id'))
    symptoms = db.Column(db.Text)
    diagnosis = db.Column(db.Text)
    notes = db.Column(db.Text)
    date = db.Column(db.Date, default=datetime.utcnow)

    patient = db.relationship('Patient', backref='medical_records')
    doctor = db.relationship('Doctor', backref='medical_records')

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'doctor_name': self.doctor.user.full_name if (self.doctor and self.doctor.user) else None,
            'symptoms': self.symptoms,
            'diagnosis': self.diagnosis,
            'notes': self.notes,
            'date': self.date.isoformat() if self.date else None,
        }


class Staff(db.Model):
    __tablename__ = 'staff'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    designation = db.Column(db.String(150))
    department = db.Column(db.String(100))

    user = db.relationship('User', backref='staff_profile')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.user.full_name if self.user else None,
            'email': self.user.email if self.user else None,
            'phone': self.user.phone if self.user else None,
            'designation': self.designation,
            'department': self.department,
        }

class Prescription(db.Model):
    __tablename__ = 'prescriptions'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctors.id'), nullable=False)
    medicines = db.Column(db.Text)
    instructions = db.Column(db.Text)
    date = db.Column(db.Date, default=datetime.utcnow)

    patient = db.relationship('Patient', backref='prescriptions')
    doctor = db.relationship('Doctor', backref='prescriptions')

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'doctor_name': self.doctor.user.full_name if (self.doctor and self.doctor.user) else None,
            'medicines': json.loads(self.medicines) if self.medicines else [],
            'instructions': self.instructions,
            'date': self.date.isoformat() if self.date else None,
        }


class LabReport(db.Model):
    __tablename__ = 'lab_reports'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctors.id'))
    test_name = db.Column(db.String(150))
    result = db.Column(db.Text)
    status = db.Column(db.String(20), default='pending')
    file_url = db.Column(db.String(255))
    date = db.Column(db.Date, default=datetime.utcnow)

    patient = db.relationship('Patient', backref='lab_reports')

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'patient_name': self.patient.user.full_name if (self.patient and self.patient.user) else None,
            'test_name': self.test_name,
            'result': self.result,
            'status': self.status,
            'file_url': self.file_url,
            'date': self.date.isoformat() if self.date else None,
        }


class RadiologyReport(db.Model):
    __tablename__ = 'radiology_reports'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctors.id'))
    scan_type = db.Column(db.String(150))
    findings = db.Column(db.Text)
    status = db.Column(db.String(20), default='pending')
    file_url = db.Column(db.String(255))
    date = db.Column(db.Date, default=datetime.utcnow)

    patient = db.relationship('Patient', backref='radiology_reports')

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'patient_name': self.patient.user.full_name if (self.patient and self.patient.user) else None,
            'scan_type': self.scan_type,
            'findings': self.findings,
            'status': self.status,
            'file_url': self.file_url,
            'date': self.date.isoformat() if self.date else None,
        }


class DietPlan(db.Model):
    __tablename__ = 'diet_plans'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    nutritionist_id = db.Column(db.Integer, db.ForeignKey('nutritionists.id'))
    disease = db.Column(db.String(100))
    time_slot = db.Column(db.String(50))
    food_item = db.Column(db.String(255))
    quantity = db.Column(db.String(100))
    comments = db.Column(db.Text)

    patient = db.relationship('Patient', backref='diet_plans')

    def to_dict(self):
        return {
            'id': self.id,
            'disease': self.disease,
            'time_slot': self.time_slot,
            'food_item': self.food_item,
            'quantity': self.quantity,
            'comments': self.comments,
        }


class VitalSign(db.Model):
    __tablename__ = 'vital_signs'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    recorded_by = db.Column(db.Integer, db.ForeignKey('doctors.id'))
    blood_pressure = db.Column(db.String(20))
    heart_rate = db.Column(db.Integer)
    blood_glucose = db.Column(db.Float)
    bmi = db.Column(db.Float)
    oxygen_saturation = db.Column(db.Float)
    temperature = db.Column(db.Float)
    date = db.Column(db.DateTime, default=datetime.utcnow)

    patient = db.relationship('Patient', backref='vitals')

    def to_dict(self):
        return {
            'id': self.id,
            'blood_pressure': self.blood_pressure,
            'heart_rate': self.heart_rate,
            'blood_glucose': self.blood_glucose,
            'bmi': self.bmi,
            'oxygen_saturation': self.oxygen_saturation,
            'temperature': self.temperature,
            'date': self.date.isoformat() if self.date else None,
        }


class Invoice(db.Model):
    __tablename__ = 'invoices'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'))
    description = db.Column(db.String(255))
    amount = db.Column(db.Numeric(10, 2))
    status = db.Column(db.String(20), default='pending')
    date = db.Column(db.Date, default=datetime.utcnow)

    patient = db.relationship('Patient', backref='invoices')

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'patient_name': self.patient.user.full_name if (self.patient and self.patient.user) else None,
            'description': self.description,
            'amount': float(self.amount) if self.amount is not None else 0,
            'status': self.status,
            'date': self.date.isoformat() if self.date else None,
        }


class Notification(db.Model):
    __tablename__ = 'notifications'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(150))
    message = db.Column(db.Text)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'message': self.message,
            'is_read': self.is_read,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class Admission(db.Model):
    __tablename__ = 'admissions'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctors.id'))
    ward = db.Column(db.String(100))
    bed = db.Column(db.String(50))
    reason = db.Column(db.String(255))
    notes = db.Column(db.Text)
    admission_date = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='admitted')

    patient = db.relationship('Patient', backref='admissions')
    doctor = db.relationship('Doctor', backref='admissions')
    discharge = db.relationship('Discharge', backref='admission', uselist=False)

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'patient_name': self.patient.user.full_name if (self.patient and self.patient.user) else None,
            'doctor_id': self.doctor_id,
            'doctor_name': self.doctor.user.full_name if (self.doctor and self.doctor.user) else None,
            'ward': self.ward,
            'bed': self.bed,
            'reason': self.reason,
            'notes': self.notes,
            'admission_date': self.admission_date.isoformat() if self.admission_date else None,
            'status': self.status,
            'discharge': self.discharge.to_dict() if self.discharge else None,
        }


class Discharge(db.Model):
    __tablename__ = 'discharges'

    id = db.Column(db.Integer, primary_key=True)
    admission_id = db.Column(db.Integer, db.ForeignKey('admissions.id'), unique=True, nullable=False)
    discharge_date = db.Column(db.DateTime, default=datetime.utcnow)
    summary = db.Column(db.Text)
    final_bill_amount = db.Column(db.Numeric(10, 2))
    payment_cleared = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {
            'id': self.id,
            'admission_id': self.admission_id,
            'discharge_date': self.discharge_date.isoformat() if self.discharge_date else None,
            'summary': self.summary,
            'final_bill_amount': float(self.final_bill_amount) if self.final_bill_amount is not None else None,
            'payment_cleared': self.payment_cleared,
        }