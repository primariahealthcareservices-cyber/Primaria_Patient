// frontend/src/pages/staff/components/PatientRegistrationTab.jsx
import { useState } from 'react';
import { registerPatient } from '../../../services/staffService';
import './PatientRegistrationTab.css';

const emptyForm = {
  full_name: '', email: '', phone: '', password: '',
  dob: '', gender: '', blood_group: '', aadhar: '', occupation: '', referred_by: '',
  emergency_contact_name: '', emergency_contact_phone: '', address: '',
  insurance_provider: '', insurance_policy_no: '',
};

const PatientRegistrationTab = ({ onNavigate }) => {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [registered, setRegistered] = useState(null);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const patient = await registerPatient(form);
      setRegistered(patient);
      setForm(emptyForm);
    } catch (err) {
      setError(err?.response?.data?.msg || 'Could not register this patient. Please check the details and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="registration-tab">
      <div className="registration-tab-heading">
        <h2>Patient Registration</h2>
        <p>Register a new patient and generate their Patient ID automatically.</p>
      </div>

      {registered && (
        <div className="registration-success-banner">
          <span>✓ {registered.name} registered successfully — Patient ID #{registered.id}</span>
          <button className="btn btn-sm btn-outline" onClick={() => onNavigate && onNavigate('patients')}>
            View Patients
          </button>
        </div>
      )}
      {error && <div className="registration-error-banner">{error}</div>}

      <div className="card">
        <form onSubmit={submit}>
          <p className="registration-section-title">Basic Details</p>
          <div className="field-grid">
            <div>
              <label>Full Name *</label>
              <input required value={form.full_name} onChange={update('full_name')} placeholder="e.g. Ramesh Kumar" />
            </div>
            <div>
              <label>Email *</label>
              <input required type="email" value={form.email} onChange={update('email')} placeholder="patient@example.com" />
            </div>
            <div>
              <label>Phone</label>
              <input value={form.phone} onChange={update('phone')} placeholder="e.g. 98765 43210" />
            </div>
            <div>
              <label>Temporary Password</label>
              <input value={form.password} onChange={update('password')} placeholder="Defaults to patient123" />
            </div>
            <div>
              <label>Date of Birth</label>
              <input type="date" value={form.dob} onChange={update('dob')} />
            </div>
            <div>
              <label>Gender</label>
              <select value={form.gender} onChange={update('gender')}>
                <option value="">Select</option>
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="O">Other</option>
              </select>
            </div>
            <div>
              <label>Blood Group</label>
              <input value={form.blood_group} onChange={update('blood_group')} placeholder="e.g. O+" />
            </div>
            <div>
              <label>Aadhaar Number</label>
              <input value={form.aadhar} onChange={update('aadhar')} placeholder="12-digit Aadhaar" />
            </div>
            <div>
              <label>Occupation</label>
              <input value={form.occupation} onChange={update('occupation')} />
            </div>
            <div>
              <label>Referred By</label>
              <input value={form.referred_by} onChange={update('referred_by')} placeholder="Doctor, friend, online..." />
            </div>
          </div>

          <p className="registration-section-title">Emergency Contact</p>
          <div className="field-grid">
            <div>
              <label>Contact Name</label>
              <input value={form.emergency_contact_name} onChange={update('emergency_contact_name')} />
            </div>
            <div>
              <label>Contact Phone</label>
              <input value={form.emergency_contact_phone} onChange={update('emergency_contact_phone')} />
            </div>
            <div className="field-full">
              <label>Address</label>
              <textarea value={form.address} onChange={update('address')} placeholder="Full address" />
            </div>
          </div>

          <p className="registration-section-title">Insurance Details</p>
          <div className="field-grid">
            <div>
              <label>Insurance Provider</label>
              <input value={form.insurance_provider} onChange={update('insurance_provider')} placeholder="e.g. Star Health" />
            </div>
            <div>
              <label>Policy Number</label>
              <input value={form.insurance_policy_no} onChange={update('insurance_policy_no')} />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={() => setForm(emptyForm)} disabled={saving}>
              Clear Form
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Registering...' : 'Register Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientRegistrationTab;