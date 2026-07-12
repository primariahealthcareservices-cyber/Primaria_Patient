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
        'medical_records': [m.to_dict() for m in MedicalRecord.query.filter_by(patient_id=patient_id).order_by(MedicalRecord.date.desc()).all()],
        'prescriptions': [p.to_dict() for p in Prescription.query.filter_by(patient_id=patient_id).order_by(Prescription.date.desc()).all()],
        'lab_reports': [l.to_dict() for l in LabReport.query.filter_by(patient_id=patient_id).order_by(LabReport.date.desc()).all()],
        'radiology_reports': [r.to_dict() for r in RadiologyReport.query.filter_by(patient_id=patient_id).order_by(RadiologyReport.date.desc()).all()],
        'vitals': [v.to_dict() for v in VitalSign.query.filter_by(patient_id=patient_id).order_by(VitalSign.date.desc()).all()],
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


# ==================================================
# My Patients
# ==================================================

def get_my_patients(doctor_id, search=None):
    patient_ids = [
        row[0] for row in
        db.session.query(Appointment.patient_id).filter_by(doctor_id=doctor_id).distinct().all()
    ]
    if not patient_ids:
        return []

    patients = Patient.query.filter(Patient.id.in_(patient_ids)).all()
    result = []
    for p in patients:
        appts = Appointment.query.filter_by(doctor_id=doctor_id, patient_id=p.id) \
            .order_by(Appointment.date.desc()).all()
        payload = p.to_dict()
        payload['visit_count'] = len(appts)
        payload['last_visit'] = appts[0].date.isoformat() if appts else None
        payload['next_scheduled'] = next(
            (a.date.isoformat() for a in appts if a.status == 'scheduled'), None
        )
        result.append(payload)

    result.sort(key=lambda x: x['last_visit'] or '', reverse=True)

    if search:
        s = search.lower()
        result = [
            p for p in result
            if (p['name'] and s in p['name'].lower()) or (p['phone'] and s in p['phone'])
        ]
    return result


# ==================================================
# Profile
# ==================================================

def get_doctor_profile(doctor):
    user = getattr(doctor, 'user', None)
    return {
        'id': doctor.id,
        'user_id': doctor.user_id,
        'name': user.full_name if user else None,
        'email': user.email if user else None,
        'phone': user.phone if user else None,
        'specialization': doctor.specialization,
        'qualification': doctor.qualification,
        'department': doctor.department,
        'license_no': doctor.license_no,
        'years_experience': doctor.years_experience,
        'consultation_fee': float(doctor.consultation_fee) if doctor.consultation_fee is not None else None,
    }


_DOCTOR_EDITABLE_FIELDS = ('specialization', 'qualification', 'department', 'license_no', 'years_experience', 'consultation_fee')
_USER_EDITABLE_FIELDS = ('full_name', 'phone')


def update_doctor_profile(doctor, data):
    for field in _DOCTOR_EDITABLE_FIELDS:
        if field in data:
            value = data.get(field)
            if field == 'years_experience' and value not in (None, ''):
                try:
                    value = int(value)
                except (TypeError, ValueError):
                    continue
            if field == 'consultation_fee' and value not in (None, ''):
                try:
                    value = float(value)
                except (TypeError, ValueError):
                    continue
            setattr(doctor, field, value)

    user = getattr(doctor, 'user', None)
    if user:
        for field in _USER_EDITABLE_FIELDS:
            if field in data:
                setattr(user, field, data.get(field))

    db.session.commit()
    return get_doctor_profile(doctor)