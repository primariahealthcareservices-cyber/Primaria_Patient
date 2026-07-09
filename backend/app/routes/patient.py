from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity
from ..models import db, Patient
from ..utils import role_required
from ..services import patient_service as svc
from ..services.patient_service import AppointmentError

patient_bp = Blueprint('patient', __name__)


def _get_or_create_patient():
    user_id = int(get_jwt_identity())
    patient = svc.get_patient_by_user_id(user_id)

    if not patient:
        try:
            patient = Patient(user_id=user_id)
            db.session.add(patient)
            db.session.commit()
        except Exception:
            db.session.rollback()
            return None
    return patient


@patient_bp.route('/profile', methods=['GET'])
@role_required('patient')
def get_profile():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile could not be verified'}), 404
    return jsonify(patient.to_dict())


@patient_bp.route('/dashboard', methods=['GET'])
@role_required('patient')
def dashboard():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile could not be verified'}), 404
    user_id = int(get_jwt_identity())
    return jsonify(svc.get_dashboard_summary(patient, user_id))


@patient_bp.route('/profile', methods=['PUT'])
@role_required('patient')
def update_profile():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404

    data = request.get_json() or {}
    editable_fields = [
        'occupation', 'address', 'emergency_contact_name', 'emergency_contact_phone',
        'insurance_provider', 'insurance_policy_no', 'blood_group', 'dob', 'gender', 'aadhar'
    ]
    for field in editable_fields:
        if field in data:
            setattr(patient, field, data[field])

    db.session.commit()
    return jsonify(patient.to_dict())


@patient_bp.route('/doctors', methods=['GET'])
@role_required('patient')
def doctors():
    department = request.args.get('department')
    doctor_list = svc.get_available_doctors(department)
    return jsonify([d.to_dict() for d in doctor_list])


@patient_bp.route('/departments', methods=['GET'])
@role_required('patient')
def departments():
    return jsonify(svc.get_departments())


@patient_bp.route('/appointments', methods=['POST'])
@role_required('patient')
def book_appointment():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile could not be verified'}), 404

    data = request.get_json() or {}
    try:
        appointment = svc.create_appointment(patient.id, data)
    except AppointmentError as e:
        return jsonify({'msg': str(e)}), 400

    return jsonify(appointment.to_dict()), 201


@patient_bp.route('/appointments/<int:appointment_id>/reschedule', methods=['PUT'])
@role_required('patient')
def reschedule_appointment_route(appointment_id):
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile could not be verified'}), 404

    data = request.get_json() or {}
    try:
        appointment = svc.reschedule_appointment(appointment_id, patient.id, data.get('date'))
    except AppointmentError as e:
        return jsonify({'msg': str(e)}), 400

    return jsonify(appointment.to_dict())


@patient_bp.route('/appointments/<int:appointment_id>/cancel', methods=['PUT'])
@role_required('patient')
def cancel_appointment_route(appointment_id):
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile could not be verified'}), 404

    try:
        appointment = svc.cancel_appointment(appointment_id, patient.id)
    except AppointmentError as e:
        return jsonify({'msg': str(e)}), 400

    return jsonify(appointment.to_dict())


@patient_bp.route('/appointments', methods=['GET'])
@role_required('patient')
def appointments():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([a.to_dict() for a in svc.get_appointments(patient.id)])


@patient_bp.route('/prescriptions', methods=['GET'])
@role_required('patient')
def prescriptions():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([p.to_dict() for p in svc.get_prescriptions(patient.id)])


@patient_bp.route('/lab-reports', methods=['GET'])
@role_required('patient')
def lab_reports():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([l.to_dict() for l in svc.get_lab_reports(patient.id)])


@patient_bp.route('/radiology-reports', methods=['GET'])
@role_required('patient')
def radiology_reports():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([r.to_dict() for r in svc.get_radiology_reports(patient.id)])


@patient_bp.route('/diet-plans', methods=['GET'])
@role_required('patient')
def diet_plans():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([d.to_dict() for d in svc.get_diet_plans(patient.id)])


@patient_bp.route('/vitals', methods=['GET'])
@role_required('patient')
def vitals():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([v.to_dict() for v in svc.get_vitals(patient.id)])


@patient_bp.route('/invoices', methods=['GET'])
@role_required('patient')
def invoices():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([i.to_dict() for i in svc.get_invoices(patient.id)])


@patient_bp.route('/notifications', methods=['GET'])
@role_required('patient')
def notifications():
    user_id = int(get_jwt_identity())
    return jsonify([n.to_dict() for n in svc.get_notifications(user_id)])