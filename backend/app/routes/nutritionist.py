from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity
from ..models import db, Nutritionist
from ..utils import role_required
from ..services import nutritionist_service as svc

nutritionist_bp = Blueprint('nutritionist', __name__)


def _get_or_create_nutritionist():
    user_id = int(get_jwt_identity())
    nutritionist = svc.get_nutritionist_by_user_id(user_id)

    if not nutritionist:
        try:
            nutritionist = Nutritionist(user_id=user_id)
            db.session.add(nutritionist)
            db.session.commit()
        except Exception:
            db.session.rollback()
            return None
    return nutritionist


@nutritionist_bp.route('/dashboard', methods=['GET'])
@role_required('nutritionist')
def dashboard():
    nutritionist = _get_or_create_nutritionist()
    if not nutritionist:
        return jsonify({'msg': 'Nutritionist profile could not be verified'}), 404
    user_id = int(get_jwt_identity())
    return jsonify(svc.get_dashboard_summary(nutritionist, user_id))


@nutritionist_bp.route('/patients', methods=['GET'])
@role_required('nutritionist')
def patients():
    return jsonify(svc.get_patients())


@nutritionist_bp.route('/patients/<int:patient_id>/diet-plans', methods=['GET'])
@role_required('nutritionist')
def diet_plans(patient_id):
    plans = svc.get_diet_plans(patient_id)
    return jsonify([p.to_dict() for p in plans])


@nutritionist_bp.route('/patients/<int:patient_id>/diet-plans', methods=['POST'])
@role_required('nutritionist')
def add_diet_plan(patient_id):
    nutritionist = _get_or_create_nutritionist()
    if not nutritionist:
        return jsonify({'msg': 'Nutritionist profile not found'}), 404
    data = request.get_json() or {}
    plan = svc.create_diet_plan(patient_id, nutritionist.id, data)
    return jsonify(plan.to_dict()), 201


@nutritionist_bp.route('/diet-plans/<int:plan_id>', methods=['DELETE'])
@role_required('nutritionist')
def remove_diet_plan(plan_id):
    ok = svc.delete_diet_plan(plan_id)
    if not ok:
        return jsonify({'msg': 'Diet plan entry not found'}), 404
    return jsonify({'msg': 'Deleted'})


@nutritionist_bp.route('/patients/<int:patient_id>/medical-history', methods=['GET'])
@role_required('nutritionist')
def medical_history(patient_id):
    records = svc.get_medical_history(patient_id)
    return jsonify([r.to_dict() for r in records])


@nutritionist_bp.route('/patients/<int:patient_id>/vitals', methods=['GET'])
@role_required('nutritionist')
def vitals(patient_id):
    records = svc.get_vitals(patient_id)
    return jsonify([v.to_dict() for v in records])


@nutritionist_bp.route('/notifications', methods=['GET'])
@role_required('nutritionist')
def notifications():
    user_id = int(get_jwt_identity())
    return jsonify([n.to_dict() for n in svc.get_notifications(user_id)])


@nutritionist_bp.route('/notifications/<int:notification_id>/read', methods=['PUT'])
@role_required('nutritionist')
def mark_read(notification_id):
    user_id = int(get_jwt_identity())
    notif = svc.mark_notification_read(notification_id, user_id)
    if not notif:
        return jsonify({'msg': 'Notification not found'}), 404
    return jsonify(notif.to_dict())


@nutritionist_bp.route('/profile', methods=['GET'])
@role_required('nutritionist')
def profile():
    nutritionist = _get_or_create_nutritionist()
    if not nutritionist:
        return jsonify({'msg': 'Nutritionist profile could not be verified'}), 404
    return jsonify(svc.get_nutritionist_profile(nutritionist))


@nutritionist_bp.route('/profile', methods=['PUT'])
@role_required('nutritionist')
def update_profile():
    nutritionist = _get_or_create_nutritionist()
    if not nutritionist:
        return jsonify({'msg': 'Nutritionist profile could not be verified'}), 404
    data = request.get_json() or {}
    updated = svc.update_nutritionist_profile(nutritionist, data)
    return jsonify(updated)