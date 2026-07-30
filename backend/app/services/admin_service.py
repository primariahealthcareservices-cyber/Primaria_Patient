from datetime import datetime, timedelta
from sqlalchemy import func
from ..models import db, User, Doctor, Patient, Nutritionist, Admin, Staff, Appointment, Invoice

PROFILE_TABLES = {
    'patient': Patient,
    'doctor': Doctor,
    'nutritionist': Nutritionist,
    'admin': Admin,
    'superadmin': Admin,
    'staff': Staff,
}


def get_stats():
    paid = Invoice.query.filter_by(status='paid').all()
    pending = Invoice.query.filter_by(status='pending').all()
    return {
        'total_patients': Patient.query.count(),
        'total_doctors': Doctor.query.count(),
        'total_nutritionists': Nutritionist.query.count(),
        'total_appointments': Appointment.query.count(),
        'pending_appointments': Appointment.query.filter_by(status='scheduled').count(),
        'total_revenue': sum(float(i.amount) for i in paid),
        'pending_revenue': sum(float(i.amount) for i in pending),
    }


def get_all_users():
    return User.query.order_by(User.created_at.desc()).all()


def create_user(email, password, role, full_name, phone, extra=None):
    if role not in PROFILE_TABLES and role != 'staff':
        raise ValueError('Invalid role')

    user = User(email=email, role=role, full_name=full_name, phone=phone)
    user.set_password(password)
    db.session.add(user)
    db.session.flush()

    profile_model = PROFILE_TABLES.get(role)
    if profile_model:
        extra = extra or {}
        db.session.add(profile_model(user_id=user.id, **extra))

    db.session.commit()
    return user


def delete_user(user_id):
    user = User.query.get(user_id)
    if not user:
        return False
    db.session.delete(user)
    db.session.commit()
    return True


def get_all_appointments():
    return Appointment.query.order_by(Appointment.date.desc()).all()


def get_all_invoices():
    return Invoice.query.order_by(Invoice.date.desc()).all()


def create_invoice(patient_id, description, amount):
    invoice = Invoice(patient_id=patient_id, description=description, amount=amount, status='pending')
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


def get_all_doctors():
    return Doctor.query.all()


def get_all_patients():
    return Patient.query.all()


def get_all_nutritionists():
    return Nutritionist.query.all()

def get_dashboard_overview():
    today = datetime.utcnow().date()
    today_start = datetime.combine(today, datetime.min.time())
    today_end = datetime.combine(today, datetime.max.time())

    paid_invoices = Invoice.query.filter_by(status='paid').all()
    pending_invoices = Invoice.query.filter_by(status='pending').all()

    return {
        'total_patients': Patient.query.count(),
        'total_doctors': Doctor.query.count(),
        'total_staff': Staff.query.count(),
        'today_appointments': Appointment.query.filter(
            Appointment.date >= today_start, Appointment.date <= today_end
        ).count(),
        'completed_appointments': Appointment.query.filter_by(status='completed').count(),
        'pending_appointments': Appointment.query.filter_by(status='scheduled').count(),
        'total_revenue': sum(float(i.amount) for i in paid_invoices),
        'pending_payments': sum(float(i.amount) for i in pending_invoices),
        'total_users': User.query.count(),
    }


def get_appointment_trend(days=7):
    today = datetime.utcnow().date()
    start_date = today - timedelta(days=days - 1)

    rows = (
        db.session.query(
            func.date(Appointment.date).label('day'),
            func.count(Appointment.id).label('count')
        )
        .filter(func.date(Appointment.date) >= start_date)
        .group_by('day')
        .all()
    )
    counts_by_day = {str(r.day): r.count for r in rows}

    labels, data = [], []
    for i in range(days):
        d = start_date + timedelta(days=i)
        labels.append(f"{d.strftime('%b')} {d.day}")
        data.append(counts_by_day.get(str(d), 0))

    return {'labels': labels, 'data': data}


def get_appointment_status_breakdown():
    rows = (
        db.session.query(Appointment.status, func.count(Appointment.id))
        .group_by(Appointment.status)
        .all()
    )
    return {
        'labels': [r[0] or 'unspecified' for r in rows],
        'data': [r[1] for r in rows],
    }


def get_revenue_overview(weeks=4):
    today = datetime.utcnow().date()
    labels, data = [], []

    for i in range(weeks - 1, -1, -1):
        week_end = today - timedelta(days=7 * i)
        week_start = week_end - timedelta(days=6)

        total = (
            db.session.query(func.coalesce(func.sum(Invoice.amount), 0))
            .filter(Invoice.status == 'paid')
            .filter(Invoice.date >= week_start, Invoice.date <= week_end)
            .scalar()
        )
        labels.append(f"Week {weeks - i}")
        data.append(float(total))

    return {'labels': labels, 'data': data}