from datetime import datetime, date as date_cls

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity

from ..models import db, Staff
from ..utils import role_required
from ..services import staff_service as svc

staff_bp = Blueprint('staff', __name__)


def _get_or_create_staff():
    user_id = int(get_jwt_identity())
    staff = svc.get_staff_by_user_id(user_id)

    if not staff:
        try:
            staff = Staff(user_id=user_id)
            db.session.add(staff)
            db.session.commit()
        except Exception:
            db.session.rollback()
            return None
    return staff


def _parse_date(value):
    if not value:
        return None
    try:
        return datetime.strptime(value, '%Y-%m-%d').date()
    except ValueError:
        return None


# ==================================================
# Dashboard
# ==================================================

@staff_bp.route('/dashboard', methods=['GET'])
@role_required('staff')
def dashboard():
    staff = _get_or_create_staff()
    if not staff:
        return jsonify({'msg': 'Staff profile could not be verified'}), 404
    user_id = int(get_jwt_identity())
    return jsonify(svc.get_dashboard_summary(staff, user_id))


# ==================================================
# Patient Registration & Patients
# ==================================================

@staff_bp.route('/patients', methods=['GET'])
@role_required('staff')
def patients():
    search = request.args.get('search')
    return jsonify(svc.get_patients(search))


@staff_bp.route('/patients', methods=['POST'])
@role_required('staff')
def register_patient():
    data = request.get_json() or {}
    try:
        patient = svc.register_patient(data)
    except ValueError as e:
        return jsonify({'msg': str(e)}), 400
    return jsonify(patient.to_dict()), 201


@staff_bp.route('/patients/<int:patient_id>', methods=['GET'])
@role_required('staff')
def patient_detail(patient_id):
    patient = svc.get_patient_detail(patient_id)
    if not patient:
        return jsonify({'msg': 'Patient not found'}), 404
    return jsonify(patient.to_dict())


# ==================================================
# Doctors / Doctor Schedule
# ==================================================

@staff_bp.route('/doctors', methods=['GET'])
@role_required('staff')
def doctors():
    return jsonify([d.to_dict() for d in svc.get_doctors()])


@staff_bp.route('/doctor-schedule', methods=['GET'])
@role_required('staff')
def doctor_schedule():
    return jsonify(svc.get_doctor_schedule())


# ==================================================
# Appointments / Check-In / Token
# ==================================================

@staff_bp.route('/appointments', methods=['GET'])
@role_required('staff')
def appointments():
    day = _parse_date(request.args.get('date')) or date_cls.today()
    status = request.args.get('status')
    return jsonify([a.to_dict() for a in svc.get_appointments(day, status)])


@staff_bp.route('/appointments', methods=['POST'])
@role_required('staff')
def add_appointment():
    data = request.get_json() or {}
    appt = svc.book_appointment(data)
    return jsonify(appt.to_dict()), 201


@staff_bp.route('/appointments/<int:appointment_id>', methods=['PUT'])
@role_required('staff')
def edit_appointment(appointment_id):
    data = request.get_json() or {}
    appt = svc.update_appointment(appointment_id, data)
    if not appt:
        return jsonify({'msg': 'Appointment not found'}), 404
    return jsonify(appt.to_dict())


@staff_bp.route('/appointments/<int:appointment_id>/check-in', methods=['POST'])
@role_required('staff')
def check_in(appointment_id):
    appt = svc.check_in_appointment(appointment_id)
    if not appt:
        return jsonify({'msg': 'Appointment not found'}), 404
    return jsonify(appt.to_dict())


@staff_bp.route('/appointments/<int:appointment_id>/check-out', methods=['POST'])
@role_required('staff')
def check_out(appointment_id):
    appt = svc.check_out_appointment(appointment_id)
    if not appt:
        return jsonify({'msg': 'Appointment not found'}), 404
    return jsonify(appt.to_dict())


# ==================================================
# Billing / Invoices
# ==================================================

@staff_bp.route('/invoices', methods=['GET'])
@role_required('staff')
def invoices():
    patient_id = request.args.get('patient_id', type=int)
    status = request.args.get('status')
    return jsonify([i.to_dict() for i in svc.get_invoices(patient_id, status)])


@staff_bp.route('/invoices', methods=['POST'])
@role_required('staff')
def add_invoice():
    data = request.get_json() or {}
    invoice = svc.create_invoice(data)
    return jsonify(invoice.to_dict()), 201


@staff_bp.route('/invoices/<int:invoice_id>/status', methods=['PUT'])
@role_required('staff')
def edit_invoice_status(invoice_id):
    data = request.get_json() or {}
    invoice = svc.update_invoice_status(invoice_id, data.get('status'))
    if not invoice:
        return jsonify({'msg': 'Invoice not found'}), 404
    return jsonify(invoice.to_dict())


# ==================================================
# Lab & Radiology Reports
# ==================================================

@staff_bp.route('/lab-reports', methods=['GET'])
@role_required('staff')
def lab_reports():
    patient_id = request.args.get('patient_id', type=int)
    return jsonify([r.to_dict() for r in svc.get_lab_reports(patient_id)])


@staff_bp.route('/lab-reports', methods=['POST'])
@role_required('staff')
def add_lab_report():
    data = request.get_json() or {}
    report = svc.create_lab_report(data)
    return jsonify(report.to_dict()), 201


@staff_bp.route('/lab-reports/<int:report_id>', methods=['PUT'])
@role_required('staff')
def edit_lab_report(report_id):
    data = request.get_json() or {}
    report = svc.update_lab_report(report_id, data)
    if not report:
        return jsonify({'msg': 'Lab report not found'}), 404
    return jsonify(report.to_dict())


@staff_bp.route('/radiology-reports', methods=['GET'])
@role_required('staff')
def radiology_reports():
    patient_id = request.args.get('patient_id', type=int)
    return jsonify([r.to_dict() for r in svc.get_radiology_reports(patient_id)])


@staff_bp.route('/radiology-reports', methods=['POST'])
@role_required('staff')
def add_radiology_report():
    data = request.get_json() or {}
    report = svc.create_radiology_report(data)
    return jsonify(report.to_dict()), 201


@staff_bp.route('/radiology-reports/<int:report_id>', methods=['PUT'])
@role_required('staff')
def edit_radiology_report(report_id):
    data = request.get_json() or {}
    report = svc.update_radiology_report(report_id, data)
    if not report:
        return jsonify({'msg': 'Radiology report not found'}), 404
    return jsonify(report.to_dict())


# ==================================================
# Admissions & Discharge
# ==================================================

@staff_bp.route('/admissions', methods=['GET'])
@role_required('staff')
def admissions():
    status = request.args.get('status')
    return jsonify([a.to_dict() for a in svc.get_admissions(status)])


@staff_bp.route('/admissions', methods=['POST'])
@role_required('staff')
def add_admission():
    data = request.get_json() or {}
    admission = svc.create_admission(data)
    return jsonify(admission.to_dict()), 201


@staff_bp.route('/admissions/<int:admission_id>/discharge', methods=['POST'])
@role_required('staff')
def discharge_admission(admission_id):
    data = request.get_json() or {}
    try:
        discharge = svc.create_discharge(admission_id, data)
    except ValueError as e:
        return jsonify({'msg': str(e)}), 400
    if not discharge:
        return jsonify({'msg': 'Admission not found'}), 404
    return jsonify(discharge.to_dict()), 201


# ==================================================
# Notifications
# ==================================================

@staff_bp.route('/notifications', methods=['GET'])
@role_required('staff')
def notifications():
    user_id = int(get_jwt_identity())
    return jsonify([n.to_dict() for n in svc.get_notifications(user_id)])


@staff_bp.route('/notifications/<int:notification_id>/read', methods=['PUT'])
@role_required('staff')
def mark_read(notification_id):
    user_id = int(get_jwt_identity())
    notif = svc.mark_notification_read(notification_id, user_id)
    if not notif:
        return jsonify({'msg': 'Notification not found'}), 404
    return jsonify(notif.to_dict())


# ==================================================
# Patient Communication
# ==================================================

@staff_bp.route('/communications', methods=['POST'])
@role_required('staff')
def send_communication():
    data = request.get_json() or {}
    patient_id = data.get('patient_id')
    title = data.get('title')
    message = data.get('message')
    if not patient_id or not message:
        return jsonify({'msg': 'patient_id and message are required'}), 400
    notif = svc.send_patient_notification(patient_id, title or 'Message from Front Desk', message)
    if not notif:
        return jsonify({'msg': 'Patient not found'}), 404
    return jsonify(notif.to_dict()), 201


# ==================================================
# Profile
# ==================================================

@staff_bp.route('/profile', methods=['GET'])
@role_required('staff')
def profile():
    staff = _get_or_create_staff()
    if not staff:
        return jsonify({'msg': 'Staff profile could not be verified'}), 404
    return jsonify(svc.get_staff_profile(staff))


@staff_bp.route('/profile', methods=['PUT'])
@role_required('staff')
def update_profile():
    staff = _get_or_create_staff()
    if not staff:
        return jsonify({'msg': 'Staff profile could not be verified'}), 404
    data = request.get_json() or {}
    updated = svc.update_staff_profile(staff, data)
    return jsonify(updated)