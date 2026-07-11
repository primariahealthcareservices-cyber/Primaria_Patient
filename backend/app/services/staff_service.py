from datetime import datetime, date as date_cls

from ..models import (
    db, User, Patient, Doctor, Staff, Appointment, Invoice,
    LabReport, RadiologyReport, Notification, Admission, Discharge
)


def get_staff_by_user_id(user_id):
    return Staff.query.filter_by(user_id=user_id).first()


# ==================================================
# Dashboard
# ==================================================

def get_dashboard_summary(staff, user_id):
    today = date_cls.today()

    todays_appointments = Appointment.query.filter(
        db.func.date(Appointment.date) == today
    ).order_by(Appointment.date.asc()).all()

    checked_in = [a for a in todays_appointments if a.check_in_status in ('checked_in', 'in_consultation')]
    waiting = [a for a in todays_appointments if a.check_in_status == 'checked_in']
    completed = [a for a in todays_appointments if a.check_in_status == 'completed']
    today_patients_count = len({a.patient_id for a in todays_appointments})

    pending_invoices = Invoice.query.filter_by(status='pending').order_by(Invoice.id.desc()).all()

    today_registrations = User.query.filter(
        User.role == 'patient', db.func.date(User.created_at) == today
    ).count()

    admissions_today = Admission.query.filter(
        db.func.date(Admission.admission_date) == today
    ).count()
    discharges_today = Discharge.query.filter(
        db.func.date(Discharge.discharge_date) == today
    ).count()

    lab_reports_uploaded = LabReport.query.filter(
        db.func.date(LabReport.date) == today, LabReport.status == 'completed'
    ).count()

    notifications = Notification.query.filter_by(user_id=user_id) \
        .order_by(Notification.created_at.desc()).all()
    unread_count = sum(1 for n in notifications if not n.is_read)

    revenue_today = sum(
        float(i.amount) for i in Invoice.query.filter(
            Invoice.status == 'paid', db.func.date(Invoice.date) == today
        ).all()
    )

    recent_registrations = Patient.query.order_by(Patient.id.desc()).limit(6).all()

    return {
        'stats': {
            'today_patients': today_patients_count,
            'today_appointments': len(todays_appointments),
            'checked_in_patients': len(checked_in),
            'waiting_patients': len(waiting),
            'completed_appointments': len(completed),
            'pending_bills': len(pending_invoices),
            'new_registrations': today_registrations,
            'admissions_today': admissions_today,
            'discharges_today': discharges_today,
            'lab_reports_uploaded': lab_reports_uploaded,
            'unread_notifications': unread_count,
            'revenue_today': revenue_today,
        },
        'todays_appointments': [a.to_dict() for a in todays_appointments[:8]],
        'waiting_queue': [a.to_dict() for a in waiting],
        'recent_registrations': [p.to_dict() for p in recent_registrations],
        'pending_payments': [i.to_dict() for i in pending_invoices[:6]],
        'recent_notifications': [n.to_dict() for n in notifications[:5]],
    }


# ==================================================
# Patient Registration & Patients
# ==================================================

def register_patient(data):
    email = (data.get('email') or '').strip()
    full_name = (data.get('full_name') or '').strip()
    if not email or not full_name:
        raise ValueError('Full name and email are required')

    if User.query.filter_by(email=email).first():
        raise ValueError('A user with this email already exists')

    user = User(
        email=email,
        role='patient',
        full_name=full_name,
        phone=data.get('phone'),
    )
    user.set_password(data.get('password') or 'patient123')
    db.session.add(user)
    db.session.flush()

    patient = Patient(
        user_id=user.id,
        dob=data.get('dob') or None,
        gender=data.get('gender'),
        blood_group=data.get('blood_group'),
        aadhar=data.get('aadhar'),
        occupation=data.get('occupation'),
        referred_by=data.get('referred_by'),
        emergency_contact_name=data.get('emergency_contact_name'),
        emergency_contact_phone=data.get('emergency_contact_phone'),
        address=data.get('address'),
        insurance_provider=data.get('insurance_provider'),
        insurance_policy_no=data.get('insurance_policy_no'),
    )
    db.session.add(patient)
    db.session.commit()
    return patient


def get_patients(search=None):
    patients = Patient.query.order_by(Patient.id.desc()).all()
    result = [p.to_dict() for p in patients]
    if search:
        s = search.lower()
        result = [
            p for p in result
            if (p['name'] and s in p['name'].lower()) or (p['phone'] and s in p['phone'])
        ]
    return result


def get_patient_detail(patient_id):
    return Patient.query.get(patient_id)


# ==================================================
# Doctors / Doctor Schedule
# ==================================================

def get_doctors():
    return Doctor.query.all()


def get_doctor_schedule():
    today = date_cls.today()
    doctors = Doctor.query.all()
    schedule = []
    for d in doctors:
        todays = Appointment.query.filter(
            Appointment.doctor_id == d.id, db.func.date(Appointment.date) == today
        ).order_by(Appointment.date.asc()).all()
        upcoming = [a for a in todays if a.status == 'scheduled']
        payload = d.to_dict()
        payload['today_appointment_count'] = len(todays)
        payload['next_appointment_time'] = upcoming[0].date.isoformat() if upcoming else None
        schedule.append(payload)
    return schedule


# ==================================================
# Appointments / Check-In / Token
# ==================================================

def get_appointments(day=None, status=None):
    query = Appointment.query
    if day:
        query = query.filter(db.func.date(Appointment.date) == day)
    if status:
        query = query.filter_by(status=status)
    return query.order_by(Appointment.date.asc()).all()


def book_appointment(data):
    appt = Appointment(
        patient_id=data.get('patient_id'),
        doctor_id=data.get('doctor_id'),
        date=data.get('date'),
        reason=data.get('reason'),
        type=data.get('type', 'in-person'),
    )
    db.session.add(appt)
    db.session.commit()
    return appt


def update_appointment(appointment_id, data):
    appt = Appointment.query.get(appointment_id)
    if not appt:
        return None
    for field in ('date', 'reason', 'status', 'type'):
        if field in data:
            setattr(appt, field, data[field])
    db.session.commit()
    return appt


def _next_token_no(day):
    last = Appointment.query.filter(
        db.func.date(Appointment.date) == day, Appointment.token_no.isnot(None)
    ).order_by(Appointment.token_no.desc()).first()
    return (last.token_no + 1) if (last and last.token_no) else 1


def check_in_appointment(appointment_id):
    appt = Appointment.query.get(appointment_id)
    if not appt:
        return None
    appt.check_in_status = 'checked_in'
    appt.checked_in_at = datetime.utcnow()
    if not appt.token_no:
        appt.token_no = _next_token_no(appt.date.date())
    db.session.commit()
    return appt


def check_out_appointment(appointment_id):
    appt = Appointment.query.get(appointment_id)
    if not appt:
        return None
    appt.check_in_status = 'completed'
    appt.checked_out_at = datetime.utcnow()
    appt.status = 'completed'
    db.session.commit()
    return appt


# ==================================================
# Billing / Invoices
# ==================================================

def get_invoices(patient_id=None, status=None):
    query = Invoice.query
    if patient_id:
        query = query.filter_by(patient_id=patient_id)
    if status:
        query = query.filter_by(status=status)
    return query.order_by(Invoice.id.desc()).all()


def create_invoice(data):
    invoice = Invoice(
        patient_id=data.get('patient_id'),
        description=data.get('description'),
        amount=data.get('amount'),
        status=data.get('status', 'pending'),
    )
    db.session.add(invoice)
    db.session.commit()
    return invoice


def update_invoice_status(invoice_id, status):
    invoice = Invoice.query.get(invoice_id)
    if not invoice:
        return None
    invoice.status = status
    db.session.commit()
    return invoice


# ==================================================
# Lab & Radiology Reports
# ==================================================

def get_lab_reports(patient_id=None):
    query = LabReport.query
    if patient_id:
        query = query.filter_by(patient_id=patient_id)
    return query.order_by(LabReport.id.desc()).all()


def create_lab_report(data):
    report = LabReport(
        patient_id=data.get('patient_id'),
        doctor_id=data.get('doctor_id') or None,
        test_name=data.get('test_name'),
        result=data.get('result'),
        status=data.get('status', 'pending'),
        file_url=data.get('file_url'),
    )
    db.session.add(report)
    db.session.commit()
    return report


def update_lab_report(report_id, data):
    report = LabReport.query.get(report_id)
    if not report:
        return None
    for field in ('status', 'result', 'file_url'):
        if field in data:
            setattr(report, field, data[field])
    db.session.commit()
    return report


def get_radiology_reports(patient_id=None):
    query = RadiologyReport.query
    if patient_id:
        query = query.filter_by(patient_id=patient_id)
    return query.order_by(RadiologyReport.id.desc()).all()


def create_radiology_report(data):
    report = RadiologyReport(
        patient_id=data.get('patient_id'),
        doctor_id=data.get('doctor_id') or None,
        scan_type=data.get('scan_type'),
        findings=data.get('findings'),
        status=data.get('status', 'pending'),
        file_url=data.get('file_url'),
    )
    db.session.add(report)
    db.session.commit()
    return report


def update_radiology_report(report_id, data):
    report = RadiologyReport.query.get(report_id)
    if not report:
        return None
    for field in ('status', 'findings', 'file_url'):
        if field in data:
            setattr(report, field, data[field])
    db.session.commit()
    return report


# ==================================================
# Admissions & Discharge
# ==================================================

def get_admissions(status=None):
    query = Admission.query
    if status:
        query = query.filter_by(status=status)
    return query.order_by(Admission.id.desc()).all()


def create_admission(data):
    admission = Admission(
        patient_id=data.get('patient_id'),
        doctor_id=data.get('doctor_id') or None,
        ward=data.get('ward'),
        bed=data.get('bed'),
        reason=data.get('reason'),
        notes=data.get('notes'),
    )
    db.session.add(admission)
    db.session.commit()
    return admission


def create_discharge(admission_id, data):
    admission = Admission.query.get(admission_id)
    if not admission:
        return None
    if admission.discharge:
        raise ValueError('This admission has already been discharged')

    discharge = Discharge(
        admission_id=admission_id,
        summary=data.get('summary'),
        final_bill_amount=data.get('final_bill_amount') or None,
        payment_cleared=bool(data.get('payment_cleared', False)),
    )
    admission.status = 'discharged'
    db.session.add(discharge)
    db.session.commit()
    return discharge


# ==================================================
# Notifications
# ==================================================

def get_notifications(user_id):
    return Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()


def mark_notification_read(notification_id, user_id):
    notif = Notification.query.filter_by(id=notification_id, user_id=user_id).first()
    if not notif:
        return None
    notif.is_read = True
    db.session.commit()
    return notif


# ==================================================
# Patient Communication
# ==================================================

def send_patient_notification(patient_id, title, message):
    patient = Patient.query.get(patient_id)
    if not patient:
        return None
    notif = Notification(user_id=patient.user_id, title=title, message=message)
    db.session.add(notif)
    db.session.commit()
    return notif


# ==================================================
# Profile
# ==================================================

def get_staff_profile(staff):
    user = getattr(staff, 'user', None)
    return {
        'id': staff.id,
        'user_id': staff.user_id,
        'name': user.full_name if user else None,
        'email': user.email if user else None,
        'phone': user.phone if user else None,
        'designation': staff.designation,
        'department': staff.department,
    }


_STAFF_EDITABLE_FIELDS = ('designation', 'department')
_USER_EDITABLE_FIELDS = ('full_name', 'phone')


def update_staff_profile(staff, data):
    for field in _STAFF_EDITABLE_FIELDS:
        if field in data:
            setattr(staff, field, data.get(field))

    user = getattr(staff, 'user', None)
    if user:
        for field in _USER_EDITABLE_FIELDS:
            if field in data:
                setattr(user, field, data.get(field))

    db.session.commit()
    return get_staff_profile(staff)