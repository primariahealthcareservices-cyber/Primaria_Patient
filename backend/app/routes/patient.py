from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity
from ..models import db, Patient
from ..utils import role_required
from ..services import patient_service as svc
from ..services.patient_service import AppointmentError
from ..models import db, Patient, User
import os
from flask import send_file, current_app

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
    try:
        return jsonify(svc.get_dashboard_summary(patient, user_id))
    except Exception as e:
        db.session.rollback()
        return jsonify({'msg': f'Dashboard error: {str(e)}'}), 500


@patient_bp.route('/prescriptions/<int:prescription_id>/pdf', methods=['GET'])
@role_required('patient')
def download_prescription_pdf(prescription_id):
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile could not be verified'}), 404

    prescription = svc.get_prescription_by_id(prescription_id, patient.id)
    if not prescription:
        return jsonify({'msg': 'Prescription not found'}), 404

    pdf_buffer = svc.generate_prescription_pdf(prescription)
    filename = f'prescription_{prescription.id}_{prescription.date}.pdf'
    return send_file(pdf_buffer, mimetype='application/pdf', as_attachment=True, download_name=filename)


def _resolve_upload_path(file_url):
    """Resolve a stored file_url (e.g. 'uploads/blood1.pdf') to a safe absolute path,
    preventing path traversal outside the configured upload folder."""
    if not file_url:
        return None
    base_dir = os.path.abspath(current_app.config.get('UPLOAD_FOLDER', os.path.join(os.getcwd(), 'uploads')))
    candidate = os.path.abspath(os.path.join(base_dir, file_url))
    if not candidate.startswith(base_dir):
        return None
    return candidate if os.path.isfile(candidate) else None


@patient_bp.route('/lab-reports/<int:report_id>/download', methods=['GET'])
@role_required('patient')
def download_lab_report(report_id):
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile could not be verified'}), 404

    report = svc.get_lab_report_by_id(report_id, patient.id)
    if not report:
        return jsonify({'msg': 'Lab report not found'}), 404
    if not report.file_url:
        return jsonify({'msg': 'No file has been uploaded for this report yet'}), 404

    file_path = _resolve_upload_path(report.file_url)
    if not file_path:
        return jsonify({'msg': 'Report file could not be located on the server'}), 404

    return send_file(file_path, as_attachment=True)


@patient_bp.route('/radiology-reports/<int:report_id>/download', methods=['GET'])
@role_required('patient')
def download_radiology_report(report_id):
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile could not be verified'}), 404

    report = svc.get_radiology_report_by_id(report_id, patient.id)
    if not report:
        return jsonify({'msg': 'Radiology report not found'}), 404
    if not report.file_url:
        return jsonify({'msg': 'No file has been uploaded for this report yet'}), 404

    file_path = _resolve_upload_path(report.file_url)
    if not file_path:
        return jsonify({'msg': 'Report file could not be located on the server'}), 404

    return send_file(file_path, as_attachment=True)

@patient_bp.route('/profile', methods=['PUT'])
@role_required('patient')
def update_profile():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404

    data = request.get_json() or {}
    svc.update_patient_profile(patient, data)
    return jsonify(patient.to_dict())


@patient_bp.route('/profile/photo', methods=['PUT'])
@role_required('patient')
def update_profile_photo():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'msg': 'User not found'}), 404

    data = request.get_json() or {}
    file_url = data.get('file_url')
    if not file_url:
        return jsonify({'msg': 'file_url is required'}), 400

    svc.update_profile_photo(user, file_url)
    return jsonify(user.to_dict())


# ---------------- Emergency contacts ----------------

@patient_bp.route('/emergency-contacts', methods=['GET'])
@role_required('patient')
def emergency_contacts():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([c.to_dict() for c in svc.get_emergency_contacts(patient.id)])


@patient_bp.route('/emergency-contacts', methods=['POST'])
@role_required('patient')
def add_emergency_contact():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404
    try:
        contact = svc.add_emergency_contact(patient.id, request.get_json() or {})
    except ValueError as e:
        return jsonify({'msg': str(e)}), 400
    return jsonify(contact.to_dict()), 201


@patient_bp.route('/emergency-contacts/<int:contact_id>', methods=['DELETE'])
@role_required('patient')
def remove_emergency_contact(contact_id):
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404
    if not svc.delete_emergency_contact(contact_id, patient.id):
        return jsonify({'msg': 'Contact not found'}), 404
    return jsonify({'msg': 'Deleted'})


# ---------------- Allergies ----------------

@patient_bp.route('/allergies', methods=['GET'])
@role_required('patient')
def allergies():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([a.to_dict() for a in svc.get_allergies(patient.id)])


@patient_bp.route('/allergies', methods=['POST'])
@role_required('patient')
def add_allergy():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404
    try:
        allergy = svc.add_allergy(patient.id, request.get_json() or {})
    except ValueError as e:
        return jsonify({'msg': str(e)}), 400
    return jsonify(allergy.to_dict()), 201


@patient_bp.route('/allergies/<int:allergy_id>', methods=['DELETE'])
@role_required('patient')
def remove_allergy(allergy_id):
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404
    if not svc.delete_allergy(allergy_id, patient.id):
        return jsonify({'msg': 'Allergy not found'}), 404
    return jsonify({'msg': 'Deleted'})


# ---------------- Medical history (patient-reported) ----------------

@patient_bp.route('/medical-history', methods=['GET'])
@role_required('patient')
def medical_history_entries():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([e.to_dict() for e in svc.get_medical_history_entries(patient.id)])


@patient_bp.route('/medical-history', methods=['POST'])
@role_required('patient')
def add_medical_history_entry():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404
    try:
        entry = svc.add_medical_history_entry(patient.id, request.get_json() or {})
    except ValueError as e:
        return jsonify({'msg': str(e)}), 400
    return jsonify(entry.to_dict()), 201


@patient_bp.route('/medical-history/<int:entry_id>', methods=['DELETE'])
@role_required('patient')
def remove_medical_history_entry(entry_id):
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404
    if not svc.delete_medical_history_entry(entry_id, patient.id):
        return jsonify({'msg': 'Entry not found'}), 404
    return jsonify({'msg': 'Deleted'})


# ---------------- Family members ----------------

@patient_bp.route('/family-members', methods=['GET'])
@role_required('patient')
def family_members():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([m.to_dict() for m in svc.get_family_members(patient.id)])


@patient_bp.route('/family-members', methods=['POST'])
@role_required('patient')
def add_family_member():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404
    try:
        member = svc.add_family_member(patient.id, request.get_json() or {})
    except ValueError as e:
        return jsonify({'msg': str(e)}), 400
    return jsonify(member.to_dict()), 201


@patient_bp.route('/family-members/<int:member_id>', methods=['DELETE'])
@role_required('patient')
def remove_family_member(member_id):
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404
    if not svc.delete_family_member(member_id, patient.id):
        return jsonify({'msg': 'Family member not found'}), 404
    return jsonify({'msg': 'Deleted'})


# ---------------- Documents ----------------

@patient_bp.route('/documents', methods=['GET'])
@role_required('patient')
def documents():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify([])
    return jsonify([d.to_dict() for d in svc.get_documents(patient.id)])


@patient_bp.route('/documents', methods=['POST'])
@role_required('patient')
def add_document():
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404
    try:
        doc = svc.add_document(patient.id, request.get_json() or {})
    except ValueError as e:
        return jsonify({'msg': str(e)}), 400
    return jsonify(doc.to_dict()), 201


@patient_bp.route('/documents/<int:document_id>', methods=['DELETE'])
@role_required('patient')
def remove_document(document_id):
    patient = _get_or_create_patient()
    if not patient:
        return jsonify({'msg': 'Patient profile not found'}), 404
    if not svc.delete_document(document_id, patient.id):
        return jsonify({'msg': 'Document not found'}), 404
    return jsonify({'msg': 'Deleted'})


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