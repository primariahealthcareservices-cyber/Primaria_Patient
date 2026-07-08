from datetime import date, datetime
from app import create_app
from app.models import (
    db, User, Patient, Doctor, Nutritionist, Admin, Staff,
    Appointment, MedicalRecord, Prescription, LabReport,
    RadiologyReport, DietPlan, VitalSign, Invoice, Notification,
)

app = create_app()

with app.app_context():
    print("Synchronizing database tables...")
    db.create_all()

    # ============ USERS ============
    users_data = [
        {"email": "superadmin@primaria.com", "role": "superadmin", "full_name": "Super Admin", "phone": "9000000001"},
        {"email": "admin@primaria.com", "role": "admin", "full_name": "Hospital Admin", "phone": "9000000002"},
        {"email": "staff1@primaria.com", "role": "staff", "full_name": "Reception Staff", "phone": "9000000003"},
        {"email": "doctor1@primaria.com", "role": "doctor", "full_name": "Dr. Raj Kumar", "phone": "9000000004"},
        {"email": "doctor2@primaria.com", "role": "doctor", "full_name": "Dr. Priya Sharma", "phone": "9000000005"},
        {"email": "nutritionist@primaria.com", "role": "nutritionist", "full_name": "Anjali Nutritionist", "phone": "9000000006"},
        {"email": "patient1@gmail.com", "role": "patient", "full_name": "Ramesh Kumar", "phone": "9000000007"},
        {"email": "patient2@gmail.com", "role": "patient", "full_name": "Sita Devi", "phone": "9000000008"},
        {"email": "patient3@gmail.com", "role": "patient", "full_name": "Rahul Sharma", "phone": "9000000009"},
    ]

    print("\nSeeding users...")
    created_users = {}
    for u in users_data:
        existing = User.query.filter_by(email=u["email"]).first()
        if existing:
            print(f" -> {u['email']} already exists.")
            created_users[u["email"]] = existing
            continue

        user = User(email=u["email"], role=u["role"], full_name=u["full_name"], phone=u["phone"])
        user.set_password("password123")   # <-- proper Werkzeug hash, this is what fixes the login
        db.session.add(user)
        db.session.flush()  # get user.id immediately
        created_users[u["email"]] = user
        print(f" -> Created user: {u['email']} ({u['role']})")

    db.session.commit()

    def uid(email):
        return created_users[email].id

    # ============ ROLE PROFILES ============
    print("\nPopulating role-specific profiles...")

    if not Admin.query.filter_by(user_id=uid("superadmin@primaria.com")).first():
        db.session.add(Admin(user_id=uid("superadmin@primaria.com"),
                              designation="Super Administrator", department="Management"))
        print(" -> Admin profile: superadmin")

    if not Admin.query.filter_by(user_id=uid("admin@primaria.com")).first():
        db.session.add(Admin(user_id=uid("admin@primaria.com"),
                              designation="Hospital Administrator", department="Administration"))
        print(" -> Admin profile: admin")

    if not Staff.query.filter_by(user_id=uid("staff1@primaria.com")).first():
        db.session.add(Staff(user_id=uid("staff1@primaria.com"),
                              designation="Receptionist", department="Front Desk"))
        print(" -> Staff profile")

    if not Doctor.query.filter_by(user_id=uid("doctor1@primaria.com")).first():
        db.session.add(Doctor(
            user_id=uid("doctor1@primaria.com"), specialization="Cardiologist",
            qualification="MBBS, MD Cardiology", department="Cardiology",
            license_no="DOC1001", years_experience=10, consultation_fee=800,
        ))
        print(" -> Doctor profile: doctor1")

    if not Doctor.query.filter_by(user_id=uid("doctor2@primaria.com")).first():
        db.session.add(Doctor(
            user_id=uid("doctor2@primaria.com"), specialization="General Physician",
            qualification="MBBS", department="General Medicine",
            license_no="DOC1002", years_experience=7, consultation_fee=500,
        ))
        print(" -> Doctor profile: doctor2")

    if not Nutritionist.query.filter_by(user_id=uid("nutritionist@primaria.com")).first():
        db.session.add(Nutritionist(
            user_id=uid("nutritionist@primaria.com"), qualification="M.Sc Nutrition",
            specialization="Clinical Nutrition", license_no="NUT1001", years_experience=6,
        ))
        print(" -> Nutritionist profile")

    patient_seed = [
        ("patient1@gmail.com", date(1998, 4, 10), "M", "O+", "123456789012", "Software Engineer",
         "Google", "Lakshmi", "9876543210", "Hyderabad", "Star Health", "SH12345"),
        ("patient2@gmail.com", date(1995, 11, 20), "F", "A+", "223456789012", "Teacher",
         "Friend", "Ravi", "9876543211", "Vijayawada", "HDFC Ergo", "HD23456"),
        ("patient3@gmail.com", date(2000, 1, 15), "M", "B+", "323456789012", "Student",
         "Online", "Suresh", "9876543212", "Guntur", "ICICI Lombard", "IC34567"),
    ]
    for email, dob, gender, bg, aadhar, occ, ref, ec_name, ec_phone, addr, ins_prov, ins_pol in patient_seed:
        if not Patient.query.filter_by(user_id=uid(email)).first():
            db.session.add(Patient(
                user_id=uid(email), dob=dob, gender=gender, blood_group=bg, aadhar=aadhar,
                occupation=occ, referred_by=ref, emergency_contact_name=ec_name,
                emergency_contact_phone=ec_phone, address=addr,
                insurance_provider=ins_prov, insurance_policy_no=ins_pol,
            ))
            print(f" -> Patient profile: {email}")

    db.session.commit()

    # ============ OPERATIONAL DATA ============
    print("\nSeeding operational data...")

    patient1 = Patient.query.filter_by(user_id=uid("patient1@gmail.com")).first()
    patient2 = Patient.query.filter_by(user_id=uid("patient2@gmail.com")).first()
    patient3 = Patient.query.filter_by(user_id=uid("patient3@gmail.com")).first()
    doctor1 = Doctor.query.filter_by(user_id=uid("doctor1@primaria.com")).first()
    doctor2 = Doctor.query.filter_by(user_id=uid("doctor2@primaria.com")).first()
    nutritionist1 = Nutritionist.query.filter_by(user_id=uid("nutritionist@primaria.com")).first()

    if Appointment.query.count() == 0:
        appt1 = Appointment(patient_id=patient1.id, doctor_id=doctor1.id,
                             date=datetime(2026, 7, 15, 10, 0, 0), reason="Chest Pain",
                             status="scheduled", type="in-person")
        appt2 = Appointment(patient_id=patient2.id, doctor_id=doctor2.id,
                             date=datetime(2026, 7, 16, 11, 0, 0), reason="Fever",
                             status="completed", type="video")
        appt3 = Appointment(patient_id=patient3.id, doctor_id=doctor2.id,
                             date=datetime(2026, 7, 17, 14, 0, 0), reason="Headache",
                             status="scheduled", type="phone")
        db.session.add_all([appt1, appt2, appt3])
        db.session.flush()
        print(" -> Appointments seeded")

        db.session.add_all([
            MedicalRecord(patient_id=patient1.id, doctor_id=doctor1.id, appointment_id=appt1.id,
                          symptoms="Chest Pain, Sweating", diagnosis="Heart Blockage", notes="Needs ECG"),
            MedicalRecord(patient_id=patient2.id, doctor_id=doctor2.id, appointment_id=appt2.id,
                          symptoms="High Fever", diagnosis="Viral Fever", notes="Drink Water"),
            MedicalRecord(patient_id=patient3.id, doctor_id=doctor2.id, appointment_id=appt3.id,
                          symptoms="Migraine", diagnosis="Migraine", notes="Take Rest"),
        ])
        print(" -> Medical records seeded")

    if Prescription.query.count() == 0:
        db.session.add_all([
            Prescription(patient_id=patient1.id, doctor_id=doctor1.id,
                         medicines='[{"name": "Aspirin, Atorvastatin"}]', instructions="Twice Daily"),
            Prescription(patient_id=patient2.id, doctor_id=doctor2.id,
                         medicines='[{"name": "Paracetamol"}]', instructions="After Food"),
            Prescription(patient_id=patient3.id, doctor_id=doctor2.id,
                         medicines='[{"name": "Dolo 650"}]', instructions="Three Days"),
        ])
        print(" -> Prescriptions seeded")

    if LabReport.query.count() == 0:
        db.session.add_all([
            LabReport(patient_id=patient1.id, doctor_id=doctor1.id, test_name="Blood Test",
                      result="Normal", status="completed", file_url="uploads/blood1.pdf"),
            LabReport(patient_id=patient2.id, doctor_id=doctor2.id, test_name="CBC",
                      result=None, status="pending", file_url=None),
            LabReport(patient_id=patient3.id, doctor_id=doctor2.id, test_name="Blood Sugar",
                      result="110 mg/dL", status="completed", file_url="uploads/sugar.pdf"),
        ])
        print(" -> Lab reports seeded")

    if RadiologyReport.query.count() == 0:
        db.session.add_all([
            RadiologyReport(patient_id=patient1.id, doctor_id=doctor1.id, scan_type="Chest X-Ray",
                            findings="Normal", status="completed", file_url="uploads/xray1.pdf"),
            RadiologyReport(patient_id=patient2.id, doctor_id=doctor2.id, scan_type="CT Scan",
                            findings=None, status="pending", file_url=None),
            RadiologyReport(patient_id=patient3.id, doctor_id=doctor2.id, scan_type="MRI Brain",
                            findings="Normal", status="completed", file_url="uploads/mri.pdf"),
        ])
        print(" -> Radiology reports seeded")

    if DietPlan.query.count() == 0:
        db.session.add_all([
            DietPlan(patient_id=patient1.id, nutritionist_id=nutritionist1.id, disease="Heart Disease",
                     time_slot="Breakfast", food_item="Oats", quantity="1 Bowl", comments="Low Salt"),
            DietPlan(patient_id=patient1.id, nutritionist_id=nutritionist1.id, disease="Heart Disease",
                     time_slot="Lunch", food_item="Brown Rice", quantity="1 Cup", comments="No Oil"),
            DietPlan(patient_id=patient2.id, nutritionist_id=nutritionist1.id, disease="Diabetes",
                     time_slot="Dinner", food_item="Vegetable Soup", quantity="1 Bowl", comments="No Sugar"),
            DietPlan(patient_id=patient3.id, nutritionist_id=nutritionist1.id, disease="Obesity",
                     time_slot="Breakfast", food_item="Fruits", quantity="200g", comments="Daily"),
        ])
        print(" -> Diet plans seeded")

    if VitalSign.query.count() == 0:
        db.session.add_all([
            VitalSign(patient_id=patient1.id, recorded_by=doctor1.id, blood_pressure="120/80",
                      heart_rate=72, blood_glucose=98, bmi=24.1, oxygen_saturation=99, temperature=98.4),
            VitalSign(patient_id=patient2.id, recorded_by=doctor2.id, blood_pressure="130/85",
                      heart_rate=80, blood_glucose=105, bmi=25, oxygen_saturation=98, temperature=99.2),
            VitalSign(patient_id=patient3.id, recorded_by=doctor2.id, blood_pressure="118/78",
                      heart_rate=74, blood_glucose=95, bmi=22, oxygen_saturation=99, temperature=98.6),
        ])
        print(" -> Vital signs seeded")

    if Invoice.query.count() == 0:
        db.session.add_all([
            Invoice(patient_id=patient1.id, description="Cardiology Consultation", amount=1500, status="paid"),
            Invoice(patient_id=patient2.id, description="Blood Test", amount=800, status="pending"),
            Invoice(patient_id=patient3.id, description="General Consultation", amount=500, status="paid"),
        ])
        print(" -> Invoices seeded")

    if Notification.query.count() == 0:
        db.session.add_all([
            Notification(user_id=uid("patient1@gmail.com"), title="Appointment Booked",
                        message="Your appointment has been confirmed.", is_read=False),
            Notification(user_id=uid("patient2@gmail.com"), title="Lab Report",
                        message="Your lab report is ready.", is_read=True),
            Notification(user_id=uid("doctor1@primaria.com"), title="New Appointment",
                        message="You have a new appointment.", is_read=False),
            Notification(user_id=uid("nutritionist@primaria.com"), title="Diet Plan Assigned",
                        message="New patient assigned.", is_read=False),
        ])
        print(" -> Notifications seeded")

    try:
        db.session.commit()
        print("\nAll demo data seeded successfully!")
        print("\nLogin with any of these (password: password123):")
        for u in users_data:
            print(f"  {u['email']}  ({u['role']})")
    except Exception as e:
        db.session.rollback()
        print(f"\nError committing operational data: {e}")