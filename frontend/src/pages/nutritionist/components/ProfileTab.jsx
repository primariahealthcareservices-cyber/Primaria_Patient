// frontend/src/pages/nutritionist/components/ProfileTab.jsx
import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../../../services/nutritionistService';
import './ProfileTab.css';

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || 'N';

const emptyForm = {
  full_name: '',
  phone: '',
  qualification: '',
  specialization: '',
  license_no: '',
  years_experience: '',
};

const ProfileTab = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const loadProfile = () => {
    setLoading(true);
    getProfile()
      .then((data) => {
        setProfile(data);
        setForm({
          full_name: data.name || '',
          phone: data.phone || '',
          qualification: data.qualification || '',
          specialization: data.specialization || '',
          license_no: data.license_no || '',
          years_experience: data.years_experience ?? '',
        });
      })
      .catch(() => setError('Could not load your profile'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const startEditing = () => {
    setSaved(false);
    setEditing(true);
  };

  const cancelEditing = () => {
    if (profile) {
      setForm({
        full_name: profile.name || '',
        phone: profile.phone || '',
        qualification: profile.qualification || '',
        specialization: profile.specialization || '',
        license_no: profile.license_no || '',
        years_experience: profile.years_experience ?? '',
      });
    }
    setEditing(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const updated = await updateProfile({
        ...form,
        years_experience: form.years_experience === '' ? null : Number(form.years_experience),
      });
      setProfile(updated);
      setEditing(false);
      setSaved(true);
    } catch (err) {
      setError('Could not save your changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="state-text">Loading your profile...</p>;
  if (error && !profile) return <p className="state-text error">{error}</p>;
  if (!profile) return null;

  return (
    <div className="profile-tab">
      <div className="profile-tab-heading">
        <h2>My Profile</h2>
        <p>Your professional details as shown to patients and staff.</p>
      </div>

      <div className="profile-hero">
        <div className="profile-hero-identity">
          <div className="profile-avatar">{initials(profile.name)}</div>
          <div>
            <p className="profile-hero-name">{profile.name || 'Unnamed Nutritionist'}</p>
            <span className="profile-hero-role">Nutritionist</span>
            <p className="profile-hero-contact">{profile.email}{profile.phone ? ` · ${profile.phone}` : ''}</p>
          </div>
        </div>
        {!editing && (
          <button className="btn btn-accent" onClick={startEditing}>Edit Profile</button>
        )}
      </div>

      {saved && !editing && (
        <div className="profile-save-banner">Profile updated successfully</div>
      )}
      {error && profile && (
        <p className="state-text error">{error}</p>
      )}

      <div className="card">
        <div className="card-header">
          <h3>{editing ? 'Edit Details' : 'Professional Details'}</h3>
        </div>

        {!editing ? (
          <div className="profile-detail-grid">
            <div className="profile-detail-item">
              <span className="profile-detail-label">Full Name</span>
              <span className={`profile-detail-value ${!profile.name ? 'empty' : ''}`}>
                {profile.name || 'Not set'}
              </span>
            </div>
            <div className="profile-detail-item">
              <span className="profile-detail-label">Phone</span>
              <span className={`profile-detail-value ${!profile.phone ? 'empty' : ''}`}>
                {profile.phone || 'Not set'}
              </span>
            </div>
            <div className="profile-detail-item">
              <span className="profile-detail-label">Qualification</span>
              <span className={`profile-detail-value ${!profile.qualification ? 'empty' : ''}`}>
                {profile.qualification || 'Not set'}
              </span>
            </div>
            <div className="profile-detail-item">
              <span className="profile-detail-label">Specialization</span>
              <span className={`profile-detail-value ${!profile.specialization ? 'empty' : ''}`}>
                {profile.specialization || 'Not set'}
              </span>
            </div>
            <div className="profile-detail-item">
              <span className="profile-detail-label">License No.</span>
              <span className={`profile-detail-value ${!profile.license_no ? 'empty' : ''}`}>
                {profile.license_no || 'Not set'}
              </span>
            </div>
            <div className="profile-detail-item">
              <span className="profile-detail-label">Years of Experience</span>
              <span className={`profile-detail-value ${profile.years_experience == null ? 'empty' : ''}`}>
                {profile.years_experience != null ? profile.years_experience : 'Not set'}
              </span>
            </div>
          </div>
        ) : (
          <form className="profile-form" onSubmit={submit}>
            <div>
              <label>Full Name</label>
              <input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="e.g. Dr. Asha Rao"
              />
            </div>
            <div>
              <label>Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="e.g. 98765 43210"
              />
            </div>
            <div>
              <label>Qualification</label>
              <input
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                placeholder="e.g. M.Sc. Clinical Nutrition"
              />
            </div>
            <div>
              <label>Specialization</label>
              <input
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                placeholder="e.g. Diabetes & Weight Management"
              />
            </div>
            <div>
              <label>License No.</label>
              <input
                value={form.license_no}
                onChange={(e) => setForm({ ...form, license_no: e.target.value })}
                placeholder="e.g. NTR-2024-1183"
              />
            </div>
            <div>
              <label>Years of Experience</label>
              <input
                type="number"
                min="0"
                value={form.years_experience}
                onChange={(e) => setForm({ ...form, years_experience: e.target.value })}
                placeholder="e.g. 6"
              />
            </div>
            <div className="field-full">
              <label>Email</label>
              <input value={profile.email || ''} disabled />
              <p className="profile-form-hint">Email is tied to your login and can't be changed here.</p>
            </div>

            <div className="profile-form-actions">
              <button type="button" className="btn btn-outline" onClick={cancelEditing} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProfileTab;