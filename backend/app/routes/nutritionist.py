from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity
from ..utils import role_required
from ..services import nutritionist_service as svc

nutritionist_bp = Blueprint('nutritionist', __name__)


@nutritionist_bp.route('/patients', methods=['GET'])
@role_required('nutritionist')
def patients():
    return jsonify([p.to_dict() for p in svc.get_all_patients()])


@nutritionist_bp.route('/patients/<int:patient_id>/diet-plans', methods=['GET'])
@role_required('nutritionist')
def diet_plans(patient_id):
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


@nutritionist_bp.route('/notifications', methods=['GET'])
@role_required('nutritionist')
def notifications():
    user_id = int(get_jwt_identity())
    return jsonify([n.to_dict() for n in svc.get_notifications(user_id)])