from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity
from ..utils import role_required
from ..services import nutritionist_service as svc

nutritionist_bp = Blueprint('nutritionist', __name__)


@nutritionist_bp.route('/patients', methods=['GET'])
@role_required('nutritionist')
def get_patients():
    search = request.args.get('search')
    return jsonify([p.to_dict() for p in svc.get_all_patients(search)])


@nutritionist_bp.route('/patients/<int:patient_id>', methods=['GET'])
@role_required('nutritionist')
def get_patient_detail(patient_id):
    return jsonify(svc.get_patient_detail(patient_id))


@nutritionist_bp.route('/patients/<int:patient_id>/diet-plans', methods=['GET'])
@role_required('nutritionist')
def get_diet_plans(patient_id):
    return jsonify([d.to_dict() for d in svc.get_diet_plans(patient_id)])


@nutritionist_bp.route('/patients/<int:patient_id>/diet-plans', methods=['POST'])
@role_required('nutritionist')
def create_diet_plan(patient_id):
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    plan = svc.create_diet_plan(patient_id, user_id, data)
    return jsonify(plan.to_dict()), 201


@nutritionist_bp.route('/diet-plans/<int:plan_id>', methods=['DELETE'])
@role_required('nutritionist')
def delete_diet_plan(plan_id):
    if not svc.delete_diet_plan(plan_id):
        return jsonify({'msg': 'Plan not found'}), 404
    return jsonify({'msg': 'Deleted'})


@nutritionist_bp.route('/patients/<int:patient_id>/history', methods=['GET'])
@role_required('nutritionist')
def get_medical_history(patient_id):
    return jsonify(svc.get_medical_history(patient_id))


@nutritionist_bp.route('/patients/<int:patient_id>/vitals', methods=['GET'])
@role_required('nutritionist')
def get_vitals(patient_id):
    return jsonify([v.to_dict() for v in svc.get_vitals(patient_id)])


@nutritionist_bp.route('/notifications', methods=['GET'])
@role_required('nutritionist')
def get_notifications():
    user_id = int(get_jwt_identity())
    return jsonify([n.to_dict() for n in svc.get_notifications(user_id)])


@nutritionist_bp.route('/notifications/<int:notif_id>/read', methods=['POST'])
@role_required('nutritionist')
def mark_notification_read(notif_id):
    user_id = int(get_jwt_identity())
    if svc.mark_notification_read(notif_id, user_id):
        return jsonify({'msg': 'Marked as read'})
    return jsonify({'msg': 'Notification not found'}), 404