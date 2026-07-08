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
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class Patient(db.Model):
    __tablename__ = 'patients'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    dob = db.Column(db.Date)
    gender = db.Column(db.String(1))
    blood_group = db.Column(db.String(10))
    aadhar = db.Column(db.String(20))
    occupation = db.Column(db.String(100))
    referred_by = db.Column(db.String(100))
    emergency_contact_name = db.Column(db.String(100))
    emergency_contact_phone = db.Column(db.String(20))
    address = db.Column(db.String(255))
    insurance_provider = db.Column(db.String(150))
    insurance_policy_no = db.Column(db.String(100))

    user = db.relationship('User', backref='patient_profile')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.user.full_name if self.user else None,
            'email': self.user.email if self.user else None,
            'phone': self.user.phone if self.user else None,
            'dob': self.dob.isoformat() if self.dob else None,
            'gender': self.gender,
            'blood_group': self.blood_group,
            'aadhar': self.aadhar,
            'occupation': self.occupation,
            'referred_by': self.referred_by,
            'emergency_contact_name': self.emergency_contact_name,
            'emergency_contact_phone': self.emergency_contact_phone,
            'address': self.address,
            'insurance_provider': self.insurance_provider,
            'insurance_policy_no': self.insurance_policy_no,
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
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    patient = db.relationship('Patient', backref='appointments')
    doctor = db.relationship('Doctor', backref='appointments')

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'patient_name': self.patient.user.full_name if (self.patient and self.patient.user) else None,
            'doctor_id': self.doctor_id,
            'doctor_name': self.doctor.user.full_name if (self.doctor and self.doctor.user) else None,
            'date': self.date.isoformat() if self.date else None,
            'reason': self.reason,
            'status': self.status,
            'type': self.type,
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