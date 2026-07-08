from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from ..models import db, User, Patient, Doctor, Nutritionist, Admin, Staff

auth_bp = Blueprint('auth', __name__)

PROFILE_TABLES = {
    'patient': Patient,
    'doctor': Doctor,
    'nutritionist': Nutritionist,
    'admin': Admin,
    'superadmin': Admin,
    'staff': Staff,
}


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    required = ['email', 'password', 'full_name', 'role']
    if not all(data.get(f) for f in required):
        return jsonify({'msg': 'email, password, full_name and role are required'}), 400

    role = data['role']
    if role not in PROFILE_TABLES:
        return jsonify({'msg': 'Invalid role'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'msg': 'Email already registered'}), 409

    user = User(email=data['email'], full_name=data['full_name'], role=role, phone=data.get('phone'))
    user.set_password(data['password'])
    db.session.add(user)
    db.session.flush()

    profile_model = PROFILE_TABLES[role]
    db.session.add(profile_model(user_id=user.id))

    db.session.commit()

    # identity MUST be a string for flask-jwt-extended 4.x
    token = create_access_token(identity=str(user.id), additional_claims={'role': user.role})
    return jsonify({'token': token, 'user': user.to_dict()}), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return jsonify({'msg': 'email and password are required'}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'msg': 'Invalid email or password'}), 401

    token = create_access_token(identity=str(user.id), additional_claims={'role': user.role})
    return jsonify({'token': token, 'user': user.to_dict()})


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    user = User.query.get(int(get_jwt_identity()))
    if not user:
        return jsonify({'msg': 'User not found'}), 404
    return jsonify(user.to_dict())