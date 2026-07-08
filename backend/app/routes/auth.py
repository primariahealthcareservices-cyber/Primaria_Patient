from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from ..models import User

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    print("=" * 60)
    print("Login Request")
    print("Email:", email)

    user = User.query.filter_by(email=email).first()

    if not user:
        print("User NOT found")
        return jsonify({"msg": "Invalid email or password"}), 401

    print("User Found:", user.email)
    print("Role:", user.role)
    print("Password Hash:", user.password_hash)

    password_ok = user.check_password(password)

    print("Password Match:", password_ok)
    print("=" * 60)

    if not password_ok:
        return jsonify({"msg": "Invalid email or password"}), 401

    token = create_access_token(
        identity=str(user.id),
        additional_claims={
            "role": user.role,
            "email": user.email,
            "full_name": user.full_name,
        },
    )

    return jsonify({
        "token": token,
        "role": user.role,
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
        },
    }), 200