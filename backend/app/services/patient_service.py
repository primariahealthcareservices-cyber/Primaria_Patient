from ..models import (
    Patient, Appointment, Prescription, LabReport,
    RadiologyReport, DietPlan, VitalSign, Invoice, Notification
)


def get_patient_by_user_id(user_id):
    return Patient.query.filter_by(user_id=user_id).first()


def get_appointments(patient_id):
    return Appointment.query.filter_by(patient_id=patient_id).order_by(Appointment.date.desc()).all()


def get_prescriptions(patient_id):
    return Prescription.query.filter_by(patient_id=patient_id).order_by(Prescription.date.desc()).all()


def get_lab_reports(patient_id):
    return LabReport.query.filter_by(patient_id=patient_id).order_by(LabReport.date.desc()).all()


def get_radiology_reports(patient_id):
    return RadiologyReport.query.filter_by(patient_id=patient_id).order_by(RadiologyReport.date.desc()).all()


def get_diet_plans(patient_id):
    return DietPlan.query.filter_by(patient_id=patient_id).all()


def get_vitals(patient_id):
    return VitalSign.query.filter_by(patient_id=patient_id).order_by(VitalSign.date.desc()).all()


def get_invoices(patient_id):
    return Invoice.query.filter_by(patient_id=patient_id).order_by(Invoice.date.desc()).all()


def get_notifications(user_id):
    return Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()