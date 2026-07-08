from ..models import db, Patient, DietPlan, Notification


def get_all_patients():
    return Patient.query.all()


def get_diet_plans(patient_id):
    return DietPlan.query.filter_by(patient_id=patient_id).all()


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


def get_notifications(user_id):
    return Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()