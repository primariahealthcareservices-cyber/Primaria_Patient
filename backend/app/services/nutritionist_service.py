from ..models import db, Patient, DietPlan, Notification, MedicalRecord, VitalSign

def get_all_patients(search=None):
    query = Patient.query.join(Patient.user)
    if search:
        query = query.filter(
            (Patient.user.has(phone.like(f"%{search}%"))) |
            (Patient.user.has(full_name.like(f"%{search}%")))
        )
    return query.all()


def get_patient_detail(patient_id):
    patient = Patient.query.get_or_404(patient_id)
    return patient.to_dict()


def get_diet_plans(patient_id):
    return DietPlan.query.filter_by(patient_id=patient_id).order_by(DietPlan.id.desc()).all()


def create_diet_plan(patient_id, nutritionist_id, data):
    plan = DietPlan(
        patient_id=patient_id,
        nutritionist_id=nutritionist_id,
        disease=data.get('disease'),
        time_slot=data.get('time_slot'),
        food_item=data.get('food_item'),
        quantity=data.get('quantity'),
        comments=data.get('comments'),
    )
    db.session.add(plan)
    db.session.commit()
    return plan


def delete_diet_plan(plan_id):
    plan = DietPlan.query.get(plan_id)
    if not plan:
        return False
    db.session.delete(plan)
    db.session.commit()
    return True


def get_medical_history(patient_id):
    records = MedicalRecord.query.filter_by(patient_id=patient_id)\
        .order_by(MedicalRecord.date.desc()).all()
    return [r.to_dict() for r in records]


def get_vitals(patient_id):
    return VitalSign.query.filter_by(patient_id=patient_id)\
        .order_by(VitalSign.date.desc()).limit(10).all()


def get_notifications(user_id):
    return Notification.query.filter_by(user_id=user_id)\
        .order_by(Notification.created_at.desc()).all()


# New: Mark notification as read
def mark_notification_read(notification_id, user_id):
    notification = Notification.query.filter_by(id=notification_id, user_id=user_id).first()
    if notification:
        notification.is_read = True
        db.session.commit()
        return True
    return False