from datetime import date
from ..models import (
    db, Doctor, Appointment, Patient, MedicalRecord,
    Prescription, LabReport, RadiologyReport, VitalSign, Notification
)


def get_doctor_by_user_id(user_id):
    return Doctor.query.filter_by(user_id=user_id).first()


def get_today_appointments(doctor_id):
    today = date.today()
    return Appointment.query.filter(
        Appointment.doctor_id == doctor_id,
        db.func.date(Appointment.date) == today
    ).order_by(Appointment.date.asc()).all()


def get_appointments(doctor_id, status=None):
    query = Appointment.query.filter_by(doctor_id=doctor_id)
    if status:
        query = query.filter_by(status=status)
    return query.order_by(Appointment.date.desc()).all()


def update_appointment_status(appointment_id, status):
    appt = Appointment.query.get(appointment_id)
    if not appt:
        return None
    appt.status = status
    db.session.commit()
    return appt


def get_patient_full_profile(patient_id):
    patient = Patient.query.get(patient_id)
    if not patient:
        return None
    return {
        'profile': patient.to_dict(),
        'medical_records': [m.to_dict() for m in MedicalRecord.query.filter_by(patient_id=patient_id).all()],
        'prescriptions': [p.to_dict() for p in Prescription.query.filter_by(patient_id=patient_id).all()],
        'lab_reports': [l.to_dict() for l in LabReport.query.filter_by(patient_id=patient_id).all()],
        'radiology_reports': [r.to_dict() for r in RadiologyReport.query.filter_by(patient_id=patient_id).all()],
        'vitals': [v.to_dict() for v in VitalSign.query.filter_by(patient_id=patient_id).all()],
    }


def create_consultation(doctor_id, patient_id, appointment_id, symptoms, diagnosis, notes):
    record = MedicalRecord(
        patient_id=patient_id,
        doctor_id=doctor_id,
        appointment_id=appointment_id,
        symptoms=symptoms,
        diagnosis=diagnosis,
        notes=notes,
    )
    db.session.add(record)
    db.session.commit()
    return record


def create_prescription(doctor_id, patient_id, medicines_json, instructions):
    rx = Prescription(
        patient_id=patient_id,
        doctor_id=doctor_id,
        medicines=medicines_json,
        instructions=instructions,
    )
    db.session.add(rx)
    db.session.commit()
    return rx


def create_lab_request(patient_id, doctor_id, test_name):
    report = LabReport(patient_id=patient_id, doctor_id=doctor_id, test_name=test_name, status='pending')
    db.session.add(report)
    db.session.commit()
    return report


def create_radiology_request(patient_id, doctor_id, scan_type):
    report = RadiologyReport(patient_id=patient_id, doctor_id=doctor_id, scan_type=scan_type, status='pending')
    db.session.add(report)
    db.session.commit()
    return report


def add_vitals(patient_id, doctor_id, data):
    vitals = VitalSign(
        patient_id=patient_id,
        recorded_by=doctor_id,
        blood_pressure=data.get('blood_pressure'),
        heart_rate=data.get('heart_rate') or None,
        blood_glucose=data.get('blood_glucose') or None,
        bmi=data.get('bmi') or None,
        oxygen_saturation=data.get('oxygen_saturation') or None,
        temperature=data.get('temperature') or None,
    )
    db.session.add(vitals)
    db.session.commit()
    return vitals


def get_notifications(user_id):
    return Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()