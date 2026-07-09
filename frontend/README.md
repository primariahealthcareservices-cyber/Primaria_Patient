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