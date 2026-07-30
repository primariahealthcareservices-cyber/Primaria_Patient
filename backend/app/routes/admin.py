from flask import Blueprint, jsonify, request
from ..utils import role_required
from ..services import admin_service as svc

admin_bp = Blueprint('admin', __name__)


@admin_bp.route('/overview', methods=['GET'])
@role_required('admin', 'superadmin')
def overview():
    return jsonify(svc.get_stats())


@admin_bp.route('/users', methods=['GET'])
@role_required('admin', 'superadmin')
def users():
    return jsonify([u.to_dict() for u in svc.get_all_users()])


@admin_bp.route('/users', methods=['POST'])
@role_required('admin', 'superadmin')
def create_user():
    data = request.get_json() or {}
    required = ['email', 'password', 'role', 'full_name']
    if not all(data.get(f) for f in required):
        return jsonify({'msg': 'Missing required fields'}), 400
    try:
        user = svc.create_user(
            email=data['email'],
            password=data['password'],
            role=data['role'],
            full_name=data['full_name'],
            phone=data.get('phone'),
            extra=data.get('profile', {}),
        )
    except ValueError:
        return jsonify({'msg': 'Invalid role'}), 400
    except Exception as e:
        return jsonify({'msg': f'Could not create user: {str(e)}'}), 400
    return jsonify(user.to_dict()), 201


@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@role_required('admin', 'superadmin')
def delete_user(user_id):
    if not svc.delete_user(user_id):
        return jsonify({'msg': 'User not found'}), 404
    return jsonify({'msg': 'User deleted'})


@admin_bp.route('/appointments', methods=['GET'])
@role_required('admin', 'superadmin')
def appointments():
    return jsonify([a.to_dict() for a in svc.get_all_appointments()])


@admin_bp.route('/invoices', methods=['GET'])
@role_required('admin', 'superadmin')
def invoices():
    return jsonify([i.to_dict() for i in svc.get_all_invoices()])


@admin_bp.route('/invoices', methods=['POST'])
@role_required('admin', 'superadmin')
def create_invoice():
    data = request.get_json() or {}
    if not data.get('patient_id') or not data.get('amount'):
        return jsonify({'msg': 'patient_id and amount are required'}), 400
    invoice = svc.create_invoice(data['patient_id'], data.get('description'), data['amount'])
    return jsonify(invoice.to_dict()), 201


@admin_bp.route('/invoices/<int:invoice_id>/status', methods=['PUT'])
@role_required('admin', 'superadmin')
def update_invoice(invoice_id):
    data = request.get_json() or {}
    status = data.get('status')
    if status not in ['pending', 'paid']:
        return jsonify({'msg': 'Invalid status'}), 400
    invoice = svc.update_invoice_status(invoice_id, status)
    if not invoice:
        return jsonify({'msg': 'Invoice not found'}), 404
    return jsonify(invoice.to_dict())


@admin_bp.route('/doctors', methods=['GET'])
@role_required('admin', 'superadmin')
def doctors():
    return jsonify([d.to_dict() for d in svc.get_all_doctors()])


@admin_bp.route('/patients', methods=['GET'])
@role_required('admin', 'superadmin')
def patients():
    return jsonify([p.to_dict() for p in svc.get_all_patients()])

@admin_bp.route('/dashboard-overview', methods=['GET'])
@role_required('admin', 'superadmin')
def dashboard_overview():
    return jsonify(svc.get_dashboard_overview())


@admin_bp.route('/appointment-trend', methods=['GET'])
@role_required('admin', 'superadmin')
def appointment_trend():
    days = request.args.get('days', default=7, type=int)
    return jsonify(svc.get_appointment_trend(days))


@admin_bp.route('/appointment-status', methods=['GET'])
@role_required('admin', 'superadmin')
def appointment_status():
    return jsonify(svc.get_appointment_status_breakdown())


@admin_bp.route('/revenue-overview', methods=['GET'])
@role_required('admin', 'superadmin')
def revenue_overview():
    weeks = request.args.get('weeks', default=4, type=int)
    return jsonify(svc.get_revenue_overview(weeks))