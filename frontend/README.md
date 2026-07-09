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