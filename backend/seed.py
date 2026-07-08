from app import create_app
from app.models import db, User, Patient, Doctor

app = create_app()

with app.app_context():
    print("Synchronizing database tables...")
    db.create_all()

    users = [
        {"email": "patient@test.com", "role": "patient", "full_name": "John Patient"},
        {"email": "doctor@test.com", "role": "doctor", "full_name": "Dr. Sarah Smith"},
        {"email": "staff@test.com", "role": "staff", "full_name": "Reception Staff"},
        {"email": "nutritionist@test.com", "role": "nutritionist", "full_name": "Priya Sharma"},
        {"email": "admin@test.com", "role": "admin", "full_name": "Admin User"},
        {"email": "superadmin@test.com", "role": "superadmin", "full_name": "Super Admin"}
    ]

    print("\nSeeding demo users...")
    for u in users:
        existing = User.query.filter_by(email=u["email"]).first()
        if existing:
            print(f" -> {u['email']} already exists.")
            continue

        user = User(
            email=u["email"],
            role=u["role"],
            full_name=u["full_name"],
            phone="9999999999"
        )
        user.set_password("password123")
        db.session.add(user)
        print(f" -> Created user: {u['email']}")

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"Error seeding base users: {e}")

    print("\nPopulating role-specific profiles...")

    # 1. Seed Patient profile details (Using only the valid structural columns)
    patient_user = User.query.filter_by(email="patient@test.com").first()
    if patient_user and not Patient.query.filter_by(user_id=patient_user.id).first():
        demo_patient = Patient(
            user_id=patient_user.id,
            blood_group="O+",
            occupation="Software Engineer",
            emergency_contact_name="Emergency Contact",
            emergency_contact_phone="9876543210"
        )
        db.session.add(demo_patient)
        print(" -> Created Patient profile details.")

    # 2. Seed Doctor profile details
    doctor_user = User.query.filter_by(email="doctor@test.com").first()
    if doctor_user and not Doctor.query.filter_by(user_id=doctor_user.id).first():
        demo_doctor = Doctor(
            user_id=doctor_user.id,
            specialization="Cardiology",
            department="General Medicine",
            license_no="DOC123456"
        )
        db.session.add(demo_doctor)
        print(" -> Created Doctor profile details.")

    try:
        db.session.commit()
        print("\nAll demo data and profiles populated successfully!")
    except Exception as e:
        db.session.rollback()
        print(f"\nAn error occurred while committing profile models: {e}")