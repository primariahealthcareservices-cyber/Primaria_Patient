from ..models import (
    db, Patient, DietPlan, VitalSign, Notification, MedicalRecord, Nutritionist
)


def get_nutritionist_by_user_id(user_id):
    return Nutritionist.query.filter_by(user_id=user_id).first()


def get_patients():
    patients = Patient.query.all()
    result = []
    for p in patients:
        latest_vitals = VitalSign.query.filter_by(patient_id=p.id) \
            .order_by(VitalSign.date.desc()).first()
        result.append({
            'id': p.id,
            'name': p.user.full_name if p.user else None,
            'phone': p.user.phone if p.user else None,
            'email': p.user.email if p.user else None,
            'dob': p.dob.isoformat() if p.dob else None,
            'gender': p.gender,
            'blood_group': p.blood_group,
            'latest_bmi': latest_vitals.bmi if latest_vitals else None,
            'latest_blood_glucose': latest_vitals.blood_glucose if latest_vitals else None,
        })
    return result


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


def get_medical_history(patient_id):
    return MedicalRecord.query.filter_by(patient_id=patient_id).order_by(MedicalRecord.date.desc()).all()


def get_vitals(patient_id):
    return VitalSign.query.filter_by(patient_id=patient_id).order_by(VitalSign.date.desc()).all()


def get_notifications(user_id):
    return Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()


def mark_notification_read(notification_id, user_id):
    notif = Notification.query.filter_by(id=notification_id, user_id=user_id).first()
    if not notif:
        return None
    notif.is_read = True
    db.session.commit()
    return notif


# ---------------- Profile ----------------

def get_nutritionist_profile(nutritionist):
    user = getattr(nutritionist, 'user', None)
    return {
        'id': nutritionist.id,
        'user_id': nutritionist.user_id,
        'name': user.full_name if user else None,
        'email': user.email if user else None,
        'phone': user.phone if user else None,
        'qualification': nutritionist.qualification,
        'specialization': nutritionist.specialization,
        'license_no': nutritionist.license_no,
        'years_experience': nutritionist.years_experience,
    }


# Fields on the Nutritionist table itself that are safe to edit directly.
_NUTRITIONIST_EDITABLE_FIELDS = ('qualification', 'specialization', 'license_no', 'years_experience')

# Fields that actually live on the related User row.
_USER_EDITABLE_FIELDS = ('full_name', 'phone')


def update_nutritionist_profile(nutritionist, data):
    for field in _NUTRITIONIST_EDITABLE_FIELDS:
        if field in data:
            value = data.get(field)
            if field == 'years_experience' and value not in (None, ''):
                try:
                    value = int(value)
                except (TypeError, ValueError):
                    continue
            setattr(nutritionist, field, value)

    user = getattr(nutritionist, 'user', None)
    if user:
        for field in _USER_EDITABLE_FIELDS:
            if field in data:
                setattr(user, field, data.get(field))

    db.session.commit()
    return get_nutritionist_profile(nutritionist)


# ---------------- Dashboard helpers ----------------

def _bp_is_high(bp_str):
    if not bp_str or '/' not in bp_str:
        return False
    try:
        sys_, dia = (int(x) for x in bp_str.split('/'))
    except ValueError:
        return False
    return sys_ >= 140 or dia >= 90


def _is_high_risk(latest_vitals):
    if not latest_vitals:
        return False
    if latest_vitals.bmi is not None and (latest_vitals.bmi >= 30 or latest_vitals.bmi < 18.5):
        return True
    if latest_vitals.blood_glucose is not None and latest_vitals.blood_glucose > 125:
        return True
    if _bp_is_high(latest_vitals.blood_pressure):
        return True
    return False


def get_dashboard_summary(nutritionist, user_id):
    patients = Patient.query.all()
    total_patients = len(patients)

    my_diet_entries = DietPlan.query.filter_by(nutritionist_id=nutritionist.id).all()
    patients_with_plans = {dp.patient_id for dp in my_diet_entries}

    bmis = []
    high_risk = []
    for p in patients:
        latest = VitalSign.query.filter_by(patient_id=p.id).order_by(VitalSign.date.desc()).first()
        if latest and latest.bmi is not None:
            bmis.append(latest.bmi)
        if _is_high_risk(latest):
            high_risk.append({
                'id': p.id,
                'name': p.user.full_name if p.user else None,
                'bmi': latest.bmi if latest else None,
                'blood_pressure': latest.blood_pressure if latest else None,
                'blood_glucose': latest.blood_glucose if latest else None,
            })

    avg_bmi = round(sum(bmis) / len(bmis), 1) if bmis else None

    notifications = get_notifications(user_id)
    unread_count = sum(1 for n in notifications if not n.is_read)

    recent_entries = DietPlan.query.filter_by(nutritionist_id=nutritionist.id) \
        .order_by(DietPlan.id.desc()).limit(6).all()
    recent_diet_entries = []
    for e in recent_entries:
        recent_diet_entries.append({
            'id': e.id,
            'patient_id': e.patient_id,
            'patient_name': e.patient.user.full_name if (e.patient and e.patient.user) else None,
            'disease': e.disease,
            'time_slot': e.time_slot,
            'food_item': e.food_item,
            'quantity': e.quantity,
        })

    recent_patients = sorted(patients, key=lambda p: p.id, reverse=True)[:6]
    recent_patients_payload = [{
        'id': p.id,
        'name': p.user.full_name if p.user else None,
        'phone': p.user.phone if p.user else None,
        'has_diet_plan': p.id in patients_with_plans,
    } for p in recent_patients]

    return {
        'stats': {
            'total_patients': total_patients,
            'patients_with_diet_plans': len(patients_with_plans),
            'patients_without_diet_plans': total_patients - len(patients_with_plans),
            'average_bmi': avg_bmi,
            'high_risk_patients_count': len(high_risk),
            'total_diet_entries_created': len(my_diet_entries),
            'unread_notifications': unread_count,
        },
        'high_risk_patients': high_risk[:6],
        'recent_diet_entries': recent_diet_entries,
        'recent_patients': recent_patients_payload,
        'recent_notifications': [n.to_dict() for n in notifications[:5]],
    }