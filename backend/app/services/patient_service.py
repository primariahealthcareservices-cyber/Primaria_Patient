from datetime import datetime
from ..models import (
    db, Patient, Appointment, Prescription, LabReport,
    RadiologyReport, DietPlan, VitalSign, Invoice, Notification, Doctor,
    EmergencyContact, PatientAllergy, PatientMedicalHistory, PatientDocument, FamilyMember
)
import json
import io
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

def get_patient_by_user_id(user_id):
    return Patient.query.filter_by(user_id=user_id).first()

def get_appointments(patient_id):
    return Appointment.query.filter_by(patient_id=patient_id).order_by(Appointment.date.desc()).all()

def get_prescriptions(patient_id):
    return Prescription.query.filter_by(patient_id=patient_id).order_by(Prescription.date.desc()).all()

def get_lab_reports(patient_id):
    return LabReport.query.filter_by(patient_id=patient_id).order_by(LabReport.date.desc()).all()

def get_radiology_reports(patient_id):
    return RadiologyReport.query.filter_by(patient_id=patient_id).order_by(RadiologyReport.date.desc()).all()

def get_diet_plans(patient_id):
    return DietPlan.query.filter_by(patient_id=patient_id).all()

def get_vitals(patient_id):
    return VitalSign.query.filter_by(patient_id=patient_id).order_by(VitalSign.date.desc()).all()

def get_invoices(patient_id):
    return Invoice.query.filter_by(patient_id=patient_id).order_by(Invoice.date.desc()).all()

def get_notifications(user_id):
    return Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()

# ---------------- Single-record lookups (for downloads) ----------------

def get_prescription_by_id(prescription_id, patient_id):
    return Prescription.query.filter_by(id=prescription_id, patient_id=patient_id).first()


def get_lab_report_by_id(report_id, patient_id):
    return LabReport.query.filter_by(id=report_id, patient_id=patient_id).first()


def get_radiology_report_by_id(report_id, patient_id):
    return RadiologyReport.query.filter_by(id=report_id, patient_id=patient_id).first()


# ---------------- Prescription PDF generation ----------------

def generate_prescription_pdf(prescription):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.75 * inch, bottomMargin=0.75 * inch)
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle('TitleStyle', parent=styles['Title'], fontSize=18, spaceAfter=4)
    subtitle_style = ParagraphStyle(
        'SubtitleStyle', parent=styles['Normal'],
        textColor=colors.HexColor('#6b7280'), fontSize=10, spaceAfter=20,
    )

    story = [
        Paragraph("Primaria Hospital", title_style),
        Paragraph("Prescription", subtitle_style),
    ]

    patient_name = prescription.patient.user.full_name if prescription.patient and prescription.patient.user else 'Patient'
    doctor = prescription.doctor
    doctor_name = doctor.user.full_name if doctor and doctor.user else 'Doctor'
    doctor_spec = doctor.specialization if doctor else ''

    info_data = [
        ['Patient Name:', patient_name, 'Date:', prescription.date.isoformat() if prescription.date else '—'],
        ['Prescribed By:', doctor_name, 'Specialization:', doctor_spec or '—'],
    ]
    info_table = Table(info_data, colWidths=[95, 180, 80, 140])
    info_table.setStyle(TableStyle([
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (2, 0), (2, -1), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 20))

    medicines = json.loads(prescription.medicines) if prescription.medicines else []
    med_data = [['Medicine', 'Dosage', 'Frequency', 'Duration']]
    for m in medicines:
        med_data.append([
            m.get('name', '—'),
            m.get('dosage', '—'),
            m.get('frequency', '—'),
            m.get('duration', '—'),
        ])

    med_table = Table(med_data, colWidths=[155, 100, 120, 100])
    med_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2563eb')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e5e7eb')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8fafc')]),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    story.append(med_table)
    story.append(Spacer(1, 20))

    if prescription.instructions:
        story.append(Paragraph(f"<b>Instructions:</b> {prescription.instructions}", styles['Normal']))

    story.append(Spacer(1, 40))
    story.append(Paragraph("This is a system-generated prescription document.", subtitle_style))

    doc.build(story)
    buffer.seek(0)
    return buffer


# ---------------- Dashboard helpers ----------------

def _bp_status(bp_str):
    if not bp_str or '/' not in bp_str:
        return None
    try:
        sys_, dia = (int(x) for x in bp_str.split('/'))
    except ValueError:
        return None
    if sys_ < 120 and dia < 80:
        return 'Normal'
    if sys_ < 130 and dia < 80:
        return 'Elevated'
    if sys_ < 140 or dia < 90:
        return 'High (Stage 1)'
    return 'High (Stage 2)'

def _glucose_status(g):
    if g is None:
        return None
    if g < 70:
        return 'Low'
    if g <= 99:
        return 'Normal'
    if g <= 125:
        return 'Prediabetic Range'
    return 'High'

def _bmi_status(bmi):
    if bmi is None:
        return None
    if bmi < 18.5:
        return 'Underweight'
    if bmi < 25:
        return 'Healthy'
    if bmi < 30:
        return 'Overweight'
    return 'Obese'

def _hr_status(hr):
    if hr is None:
        return None
    return 'Normal' if 60 <= hr <= 100 else 'Abnormal'

def _spo2_status(spo2):
    if spo2 is None:
        return None
    return 'Normal' if spo2 >= 95 else 'Low'


def get_dashboard_summary(patient, user_id):
    now = datetime.utcnow()

    appointments = get_appointments(patient.id)
    upcoming = sorted(
        [a for a in appointments if a.status == 'scheduled' and a.date >= now],
        key=lambda a: a.date
    )
    next_appointment = upcoming[0] if upcoming else None

    prescriptions = get_prescriptions(patient.id)

    lab_reports = get_lab_reports(patient.id)
    lab_pending = [l for l in lab_reports if l.status == 'pending']

    radiology_reports = get_radiology_reports(patient.id)
    radiology_pending = [r for r in radiology_reports if r.status == 'pending']

    invoices = get_invoices(patient.id)
    pending_bills_total = sum(
        float(i.amount) for i in invoices if i.status == 'pending' and i.amount is not None
    )
    next_due_invoice = next((i for i in invoices if i.status == 'pending'), None)

    notifications = get_notifications(user_id)
    unread_notifications = sum(1 for n in notifications if not n.is_read)

    latest_vitals = VitalSign.query.filter_by(patient_id=patient.id) \
        .order_by(VitalSign.date.desc()).first()

    vitals_payload = None
    if latest_vitals:
        vitals_payload = {
            'date': latest_vitals.date.isoformat() if latest_vitals.date else None,
            'blood_pressure': latest_vitals.blood_pressure,
            'blood_pressure_status': _bp_status(latest_vitals.blood_pressure),
            'heart_rate': latest_vitals.heart_rate,
            'heart_rate_status': _hr_status(latest_vitals.heart_rate),
            'blood_glucose': latest_vitals.blood_glucose,
            'blood_glucose_status': _glucose_status(latest_vitals.blood_glucose),
            'bmi': latest_vitals.bmi,
            'bmi_status': _bmi_status(latest_vitals.bmi),
            'oxygen_saturation': latest_vitals.oxygen_saturation,
            'oxygen_saturation_status': _spo2_status(latest_vitals.oxygen_saturation),
            'temperature': latest_vitals.temperature,
        }

    # Build a merged activity timeline from recent events across modules
    timeline_events = []
    for a in appointments:
        if a.status == 'completed':
            timeline_events.append({
                'type': 'appointment',
                'title': f'Consultation with Dr. {a.doctor.user.full_name}' if a.doctor and a.doctor.user else 'Consultation completed',
                'date': a.date.isoformat() if a.date else None,
            })
    for p in prescriptions:
        timeline_events.append({
            'type': 'prescription',
            'title': f'Prescription added by Dr. {p.doctor.user.full_name}' if p.doctor and p.doctor.user else 'Prescription added',
            'date': p.date.isoformat() if p.date else None,
        })
    for l in lab_reports:
        if l.status == 'completed':
            timeline_events.append({
                'type': 'lab_report',
                'title': f'{l.test_name} report uploaded',
                'date': l.date.isoformat() if l.date else None,
            })
    for r in radiology_reports:
        if r.status == 'completed':
            timeline_events.append({
                'type': 'radiology_report',
                'title': f'{r.scan_type} report uploaded',
                'date': r.date.isoformat() if r.date else None,
            })
    for i in invoices:
        if i.status == 'paid':
            timeline_events.append({
                'type': 'invoice',
                'title': f'Payment completed — {i.description or "Invoice"}',
                'date': i.date.isoformat() if i.date else None,
            })

    timeline_events = [e for e in timeline_events if e['date']]
    timeline_events.sort(key=lambda e: e['date'], reverse=True)
    timeline_events = timeline_events[:8]

    return {
        'patient_display_id': f'PT-{now.year}-{patient.id:06d}',
        'stats': {
            'upcoming_appointments_count': len(upcoming),
            'active_prescriptions_count': len(prescriptions),
            'lab_reports_count': len(lab_reports),
            'lab_reports_pending': len(lab_pending),
            'radiology_reports_count': len(radiology_reports),
            'radiology_reports_pending': len(radiology_pending),
            'pending_bills_total': round(pending_bills_total, 2),
            'unread_notifications': unread_notifications,
        },
        'next_appointment': next_appointment.to_dict() if next_appointment else None,
        'next_due_invoice': next_due_invoice.to_dict() if next_due_invoice else None,
        'latest_vitals': vitals_payload,
        'recent_prescriptions': [p.to_dict() for p in prescriptions[:3]],
        'recent_lab_reports': [l.to_dict() for l in lab_reports[:5]],
        'recent_radiology_reports': [r.to_dict() for r in radiology_reports[:3]],
        'recent_notifications': [n.to_dict() for n in notifications[:5]],
        'activity_timeline': timeline_events,
    }


# ---------------- Doctors (for booking) ----------------

def get_available_doctors(department=None):
    query = Doctor.query
    if department:
        query = query.filter(Doctor.department == department)
    return query.all()


def get_departments():
    rows = db.session.query(Doctor.department).distinct().all()
    return [r[0] for r in rows if r[0]]



# ---------------- Profile: editable core fields ----------------

PROFILE_EDITABLE_FIELDS = [
    'occupation', 'address', 'city', 'state', 'pincode',
    'emergency_contact_name', 'emergency_contact_phone', 'alternate_phone',
    'insurance_provider', 'insurance_policy_no', 'insurance_expiry', 'insurance_coverage_amount',
    'blood_group', 'dob', 'gender', 'aadhar', 'id_proof_type',
    'marital_status', 'nationality', 'preferred_language',
    'height_cm', 'weight_kg', 'smoking_status', 'alcohol_use', 'organ_donor',
    'preferred_contact_method', 'email_notifications_enabled', 'sms_notifications_enabled',
]

PROFILE_DATE_FIELDS = {'dob', 'insurance_expiry'}


def update_patient_profile(patient, data):
    for field in PROFILE_EDITABLE_FIELDS:
        if field not in data:
            continue
        value = data[field]
        if field in PROFILE_DATE_FIELDS and value:
            try:
                value = datetime.fromisoformat(value).date()
            except ValueError:
                continue
        setattr(patient, field, value)
    db.session.commit()
    return patient


# ---------------- Emergency contacts ----------------

def get_emergency_contacts(patient_id):
    return EmergencyContact.query.filter_by(patient_id=patient_id).all()


def add_emergency_contact(patient_id, data):
    contact = EmergencyContact(
        patient_id=patient_id,
        name=data.get('name'),
        relationship=data.get('relationship'),
        phone=data.get('phone'),
        is_primary=bool(data.get('is_primary', False)),
    )
    if not contact.name or not contact.phone:
        raise ValueError('Name and phone are required')
    db.session.add(contact)
    db.session.commit()
    return contact


def delete_emergency_contact(contact_id, patient_id):
    contact = EmergencyContact.query.filter_by(id=contact_id, patient_id=patient_id).first()
    if not contact:
        return False
    db.session.delete(contact)
    db.session.commit()
    return True


# ---------------- Allergies ----------------

def get_allergies(patient_id):
    return PatientAllergy.query.filter_by(patient_id=patient_id).all()


def add_allergy(patient_id, data):
    allergy = PatientAllergy(
        patient_id=patient_id,
        allergen=data.get('allergen'),
        reaction=data.get('reaction'),
        severity=data.get('severity', 'mild'),
    )
    if not allergy.allergen:
        raise ValueError('Allergen is required')
    db.session.add(allergy)
    db.session.commit()
    return allergy


def delete_allergy(allergy_id, patient_id):
    allergy = PatientAllergy.query.filter_by(id=allergy_id, patient_id=patient_id).first()
    if not allergy:
        return False
    db.session.delete(allergy)
    db.session.commit()
    return True


# ---------------- Medical history (patient-reported) ----------------

def get_medical_history_entries(patient_id):
    return PatientMedicalHistory.query.filter_by(patient_id=patient_id).all()


def add_medical_history_entry(patient_id, data):
    entry = PatientMedicalHistory(
        patient_id=patient_id,
        category=data.get('category'),
        description=data.get('description'),
        notes=data.get('notes'),
    )
    if data.get('date_occurred'):
        try:
            entry.date_occurred = datetime.fromisoformat(data['date_occurred']).date()
        except ValueError:
            pass
    if entry.category not in ('chronic_condition', 'past_surgery', 'family_history'):
        raise ValueError('Invalid category')
    if not entry.description:
        raise ValueError('Description is required')
    db.session.add(entry)
    db.session.commit()
    return entry


def delete_medical_history_entry(entry_id, patient_id):
    entry = PatientMedicalHistory.query.filter_by(id=entry_id, patient_id=patient_id).first()
    if not entry:
        return False
    db.session.delete(entry)
    db.session.commit()
    return True


# ---------------- Family members ----------------

def get_family_members(patient_id):
    return FamilyMember.query.filter_by(patient_id=patient_id).all()


def add_family_member(patient_id, data):
    member = FamilyMember(
        patient_id=patient_id,
        name=data.get('name'),
        relationship=data.get('relationship'),
        gender=data.get('gender'),
    )
    if data.get('dob'):
        try:
            member.dob = datetime.fromisoformat(data['dob']).date()
        except ValueError:
            pass
    if not member.name:
        raise ValueError('Name is required')
    db.session.add(member)
    db.session.commit()
    return member


def delete_family_member(member_id, patient_id):
    member = FamilyMember.query.filter_by(id=member_id, patient_id=patient_id).first()
    if not member:
        return False
    db.session.delete(member)
    db.session.commit()
    return True


# ---------------- Documents ----------------

def get_documents(patient_id):
    return PatientDocument.query.filter_by(patient_id=patient_id).order_by(PatientDocument.uploaded_at.desc()).all()


def add_document(patient_id, data):
    doc = PatientDocument(
        patient_id=patient_id,
        document_type=data.get('document_type'),
        file_url=data.get('file_url'),
    )
    if not doc.document_type or not doc.file_url:
        raise ValueError('document_type and file_url are required')
    db.session.add(doc)
    db.session.commit()
    return doc


def delete_document(document_id, patient_id):
    doc = PatientDocument.query.filter_by(id=document_id, patient_id=patient_id).first()
    if not doc:
        return False
    db.session.delete(doc)
    db.session.commit()
    return True


# ---------------- Profile photo ----------------

def update_profile_photo(user, file_url):
    user.profile_photo_url = file_url
    db.session.commit()
    return user


# ---------------- Appointment booking / management ----------------

class AppointmentError(Exception):
    pass


def create_appointment(patient_id, data):
    doctor_id = data.get('doctor_id')
    date_str = data.get('date')
    reason = data.get('reason')
    appt_type = data.get('type', 'in-person')

    if not doctor_id or not date_str:
        raise AppointmentError('Doctor and date/time are required')

    doctor = Doctor.query.get(doctor_id)
    if not doctor:
        raise AppointmentError('Selected doctor was not found')

    try:
        appt_date = datetime.fromisoformat(date_str)
    except ValueError:
        raise AppointmentError('Invalid date format')

    if appt_date < datetime.utcnow():
        raise AppointmentError('Appointment date/time must be in the future')

    if appt_type not in ('in-person', 'video', 'phone'):
        raise AppointmentError('Invalid appointment type')

    # Prevent double-booking the same doctor at the same time
    clash = Appointment.query.filter_by(
        doctor_id=doctor_id, date=appt_date, status='scheduled'
    ).first()
    if clash:
        raise AppointmentError('This time slot is already booked for the selected doctor')

    appointment = Appointment(
        patient_id=patient_id,
        doctor_id=doctor_id,
        date=appt_date,
        reason=reason,
        status='scheduled',
        type=appt_type,
    )
    db.session.add(appointment)
    db.session.commit()
    return appointment


def reschedule_appointment(appointment_id, patient_id, new_date_str):
    appointment = Appointment.query.filter_by(id=appointment_id, patient_id=patient_id).first()
    if not appointment:
        raise AppointmentError('Appointment not found')
    if appointment.status != 'scheduled':
        raise AppointmentError('Only scheduled appointments can be rescheduled')

    try:
        new_date = datetime.fromisoformat(new_date_str)
    except (ValueError, TypeError):
        raise AppointmentError('Invalid date format')

    if new_date < datetime.utcnow():
        raise AppointmentError('New date/time must be in the future')

    clash = Appointment.query.filter(
        Appointment.doctor_id == appointment.doctor_id,
        Appointment.date == new_date,
        Appointment.status == 'scheduled',
        Appointment.id != appointment.id,
    ).first()
    if clash:
        raise AppointmentError('This time slot is already booked for the selected doctor')

    appointment.date = new_date
    db.session.commit()
    return appointment


def cancel_appointment(appointment_id, patient_id):
    appointment = Appointment.query.filter_by(id=appointment_id, patient_id=patient_id).first()
    if not appointment:
        raise AppointmentError('Appointment not found')
    if appointment.status != 'scheduled':
        raise AppointmentError('Only scheduled appointments can be cancelled')

    appointment.status = 'cancelled'
    db.session.commit()
    return appointment