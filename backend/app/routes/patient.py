from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity
from ..models import db, Patient
from ..utils import role_required
from ..services import patient_service as svc

patient_bp = Blueprint('patient', __name__)


def _get_or_create_patient():
    """
    Safely retrieves the patient profile. If the user exists but has no 
    row in the patients table, dynamically initializes it to prevent 500 crashes.
    """
    user_id = get_jwt_identity()
    patient = svc.get_patient_by_user_id(user_id)
    
    if not patient:
        try:
            # Dynamically seed the missing patient link row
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
    user_id = get_jwt_identity()
    return jsonify([n.to_dict() for n in svc.get_notifications(user_id)])