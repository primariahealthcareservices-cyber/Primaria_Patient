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