// frontend/src/pages/staff/components/ProfileTab.jsx
import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../../../services/staffService';
import './ProfileTab.css';

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || 'S';

const emptyForm = { full_name: '', phone: '', designation: '', department: '' };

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
          designation: data.designation || '',
          department: data.department || '',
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
        designation: profile.designation || '',
        department: profile.department || '',
      });
    }
    setEditing(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const updated = await updateProfile(form);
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
        <p>Your front-desk role details.</p>
      </div>

      <div className="profile-hero">
        <div className="profile-hero-identity">
          <div className="profile-avatar">{initials(profile.name)}</div>
          <div>
            <p className="profile-hero-name">{profile.name || 'Unnamed Staff'}</p>
            <span className="profile-hero-role">Receptionist</span>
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
          <h3>{editing ? 'Edit Details' : 'Role Details'}</h3>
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
              <span className="profile-detail-label">Designation</span>
              <span className={`profile-detail-value ${!profile.designation ? 'empty' : ''}`}>
                {profile.designation || 'Not set'}
              </span>
            </div>
            <div className="profile-detail-item">
              <span className="profile-detail-label">Department</span>
              <span className={`profile-detail-value ${!profile.department ? 'empty' : ''}`}>
                {profile.department || 'Not set'}
              </span>
            </div>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="field-grid">
              <div>
                <label>Full Name</label>
                <input
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="e.g. Priya Reddy"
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
                <label>Designation</label>
                <input
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  placeholder="e.g. Receptionist"
                />
              </div>
              <div>
                <label>Department</label>
                <input
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  placeholder="e.g. Front Desk"
                />
              </div>
              <div className="field-full">
                <label>Email</label>
                <input value={profile.email || ''} disabled />
                <p className="profile-form-hint">Email is tied to your login and can't be changed here.</p>
              </div>
            </div>

            <div className="form-actions">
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