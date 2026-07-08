import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../../../services/patientService';

const ProfileTab = () => {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getProfile()
      .then((data) => { setProfile(data); setForm(data); })
      .catch(() => setError('Could not load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await updateProfile(form);
      setProfile(updated);
      setEditing(false);
    } catch {
      setError('Could not save changes');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="state-text">Loading profile...</p>;
  if (error) return <p className="state-text error">{error}</p>;
  if (!profile) return <p className="state-text">No profile found.</p>;

  const field = (label, name, editableValue) => (
    <div className="info-item">
      <span className="info-label">{label}</span>
      {editing ? (
        <input className="input" name={name} value={editableValue || ''} onChange={handleChange} />
      ) : (
        <span className="info-value">{editableValue || '—'}</span>
      )}
    </div>
  );

  return (
    <div className="card">
      <div className="card-header">
        <h2>My Profile</h2>
        {!editing ? (
          <button className="btn btn-primary" onClick={() => setEditing(true)}>Edit</button>
        ) : (
          <div className="btn-group">
            <button className="btn btn-outline" onClick={() => { setEditing(false); setForm(profile); }}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        )}
      </div>

      <div className="info-grid">
        <div className="info-item">
          <span className="info-label">Name</span>
          <span className="info-value">{profile.name}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Email</span>
          <span className="info-value">{profile.email}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Date of Birth</span>
          <span className="info-value">{profile.dob || '—'}</span>
        </div>
        {field('Blood Group', 'blood_group', form.blood_group)}
        {field('Occupation', 'occupation', form.occupation)}
        {field('Address', 'address', form.address)}
        {field('Emergency Contact', 'emergency_contact_name', form.emergency_contact_name)}
        {field('Emergency Phone', 'emergency_contact_phone', form.emergency_contact_phone)}
        {field('Insurance Provider', 'insurance_provider', form.insurance_provider)}
        {field('Policy Number', 'insurance_policy_no', form.insurance_policy_no)}
      </div>
    </div>
  );
};

export default ProfileTab;