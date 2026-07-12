import json
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity
from ..utils import role_required
from ..services import doctor_service as svc

doctor_bp = Blueprint('doctor', __name__)


def _get_doctor():
    user_id = int(get_jwt_identity())
    return svc.get_doctor_by_user_id(user_id)


@doctor_bp.route('/overview', methods=['GET'])
@role_required('doctor')
def overview():
    doctor = _get_doctor()
    if not doctor:
        return jsonify({'msg': 'Doctor profile not found'}), 404

    today_appts = svc.get_today_appointments(doctor.id)
    all_appts = svc.get_appointments(doctor.id)

    return jsonify({
        'doctor_name': doctor.user.full_name,
        'specialization': doctor.specialization,
        'today_count': len(today_appts),
        'pending_count': len([a for a in all_appts if a.status == 'scheduled']),
        'completed_count': len([a for a in all_appts if a.status == 'completed']),
        'cancelled_count': len([a for a in all_appts if a.status == 'cancelled']),
        'total_patients': len(svc.get_my_patients(doctor.id)),
        'today_appointments': [a.to_dict() for a in today_appts],
    })


@doctor_bp.route('/appointments', methods=['GET'])
@role_required('doctor')
def appointments():
    doctor = _get_doctor()
    if not doctor:
        return jsonify([])
    status = request.args.get('status')
    return jsonify([a.to_dict() for a in svc.get_appointments(doctor.id, status)])


@doctor_bp.route('/appointments/<int:appointment_id>/status', methods=['PUT'])
@role_required('doctor')
def set_appointment_status(appointment_id):
    data = request.get_json() or {}
    status = data.get('status')
    if status not in ['scheduled', 'completed', 'cancelled']:
        return jsonify({'msg': 'Invalid status'}), 400

    appt = svc.update_appointment_status(appointment_id, status)
    if not appt:
        return jsonify({'msg': 'Appointment not found'}), 404
    return jsonify(appt.to_dict())


@doctor_bp.route('/patients', methods=['GET'])
@role_required('doctor')
def my_patients():
    doctor = _get_doctor()
    if not doctor:
        return jsonify([])
    search = request.args.get('search')
    return jsonify(svc.get_my_patients(doctor.id, search))


@doctor_bp.route('/patients/<int:patient_id>', methods=['GET'])
@role_required('doctor')
def patient_profile(patient_id):
    profile = svc.get_patient_full_profile(patient_id)
    if not profile:
        return jsonify({'msg': 'Patient not found'}), 404
    return jsonify(profile)


@doctor_bp.route('/consultations', methods=['POST'])
@role_required('doctor')
def create_consultation():
    doctor = _get_doctor()
    data = request.get_json() or {}
    record = svc.create_consultation(
        doctor_id=doctor.id,
        patient_id=data.get('patient_id'),
        appointment_id=data.get('appointment_id'),
        symptoms=data.get('symptoms'),
        diagnosis=data.get('diagnosis'),
        notes=data.get('notes'),
    )
    return jsonify(record.to_dict()), 201


@doctor_bp.route('/prescriptions', methods=['POST'])
@role_required('doctor')
def create_prescription():
    doctor = _get_doctor()
    data = request.get_json() or {}
    rx = svc.create_prescription(
        doctor_id=doctor.id,
        patient_id=data.get('patient_id'),
        medicines_json=json.dumps(data.get('medicines', [])),
        instructions=data.get('instructions'),
    )
    return jsonify(rx.to_dict()), 201


@doctor_bp.route('/lab-requests', methods=['POST'])
@role_required('doctor')
def create_lab_request():
    doctor = _get_doctor()
    data = request.get_json() or {}
    report = svc.create_lab_request(data.get('patient_id'), doctor.id, data.get('test_name'))
    return jsonify(report.to_dict()), 201


@doctor_bp.route('/radiology-requests', methods=['POST'])
@role_required('doctor')
def create_radiology_request():
    doctor = _get_doctor()
    data = request.get_json() or {}
    report = svc.create_radiology_request(data.get('patient_id'), doctor.id, data.get('scan_type'))
    return jsonify(report.to_dict()), 201


@doctor_bp.route('/vitals', methods=['POST'])
@role_required('doctor')
def add_vitals():
    doctor = _get_doctor()
    data = request.get_json() or {}
    vitals = svc.add_vitals(data.get('patient_id'), doctor.id, data)
    return jsonify(vitals.to_dict()), 201


@doctor_bp.route('/notifications', methods=['GET'])
@role_required('doctor')
def notifications():
    user_id = int(get_jwt_identity())
    return jsonify([n.to_dict() for n in svc.get_notifications(user_id)])


@doctor_bp.route('/profile', methods=['GET'])
@role_required('doctor')
def profile():
    doctor = _get_doctor()
    if not doctor:
        return jsonify({'msg': 'Doctor profile not found'}), 404
    return jsonify(svc.get_doctor_profile(doctor))


@doctor_bp.route('/profile', methods=['PUT'])
@role_required('doctor')
def update_profile():
    doctor = _get_doctor()
    if not doctor:
        return jsonify({'msg': 'Doctor profile not found'}), 404
    data = request.get_json() or {}
    updated = svc.update_doctor_profile(doctor, data)
    return jsonify(updated)