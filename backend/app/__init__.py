from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from .config import Config
from .models import db


def create_app():
    app = Flask(__name__)

    app.config.from_object(Config)

    db.init_app(app)

    jwt = JWTManager(app)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": "http://localhost:5173"
            }
        },
        supports_credentials=True
    )

    from .routes.auth import auth_bp
    from .routes.patient import patient_bp
    from .routes.doctor import doctor_bp
    from .routes.admin import admin_bp
    from .routes.nutritionist import nutritionist_bp
    from .routes.staff import staff_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(patient_bp, url_prefix="/api/patient")
    app.register_blueprint(doctor_bp, url_prefix="/api/doctor")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(nutritionist_bp, url_prefix="/api/nutritionist")
    app.register_blueprint(staff_bp, url_prefix="/api/staff")

    with app.app_context():
        db.create_all()

    return app