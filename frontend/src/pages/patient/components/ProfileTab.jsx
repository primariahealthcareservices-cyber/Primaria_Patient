import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../../../services/patientService';
import {
  getEmergencyContacts, addEmergencyContact, deleteEmergencyContact,
  getAllergies, addAllergy, deleteAllergy,
} from '../../../services/patientService';

const ProfileTab = () => {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [contacts, setContacts] = useState([]);
  const [contactForm, setContactForm] = useState({ name: '', relationship: '', phone: '', is_primary: false });

  const [allergies, setAllergies] = useState([]);
  const [allergyForm, setAllergyForm] = useState({ allergen: '', reaction: '', severity: 'mild' });

  useEffect(() => {
    Promise.all([getProfile(), getEmergencyContacts(), getAllergies()])
      .then(([p, c, a]) => { setProfile(p); setForm(p); setContacts(c); setAllergies(a); })
      .catch(() => setError('Could not load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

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

  const submitContact = async (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.phone) return;
    const created = await addEmergencyContact(contactForm);
    setContacts([...contacts, created]);
    setContactForm({ name: '', relationship: '', phone: '', is_primary: false });
  };

  const removeContact = async (id) => {
    await deleteEmergencyContact(id);
    setContacts(contacts.filter((c) => c.id !== id));
  };

  const submitAllergy = async (e) => {
    e.preventDefault();
    if (!allergyForm.allergen) return;
    const created = await addAllergy(allergyForm);
    setAllergies([...allergies, created]);
    setAllergyForm({ allergen: '', reaction: '', severity: 'mild' });
  };

  const removeAllergy = async (id) => {
    await deleteAllergy(id);
    setAllergies(allergies.filter((a) => a.id !== id));
  };

  if (loading) return <p className="state-text">Loading profile...</p>;
  if (error) return <p className="state-text error">{error}</p>;
  if (!profile) return <p className="state-text">No profile found.</p>;

  const field = (label, name, value, type = 'text') => (
    <div className="info-item">
      <span className="info-label">{label}</span>
      {editing ? (
        <input className="input" type={type} name={name} value={value || ''} onChange={handleChange} />
      ) : (
        <span className="info-value">{value ?? '—'}</span>
      )}
    </div>
  );

  const selectField = (label, name, value, options) => (
    <div className="info-item">
      <span className="info-label">{label}</span>
      {editing ? (
        <select className="input" name={name} value={value || ''} onChange={handleChange}>
          <option value="">—</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <span className="info-value capitalize">{value || '—'}</span>
      )}
    </div>
  );

  const checkboxField = (label, name, checked) => (
    <div className="info-item">
      <span className="info-label">{label}</span>
      {editing ? (
        <input type="checkbox" name={name} checked={!!checked} onChange={handleChange} />
      ) : (
        <span className="info-value">{checked ? 'Yes' : 'No'}</span>
      )}
    </div>
  );

  return (
    <div className="profile-tab">
      {/* Core profile */}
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

        <h3 className="section-label">Basic Information</h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Name</span>
            <span className="info-value">{profile.name}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Email</span>
            <span className="info-value">{profile.email}</span>
          </div>
          {field('Date of Birth', 'dob', form.dob, 'date')}
          {selectField('Gender', 'gender', form.gender, ['M', 'F', 'O'])}
          {selectField('Marital Status', 'marital_status', form.marital_status, ['single', 'married', 'divorced', 'widowed'])}
          {field('Nationality', 'nationality', form.nationality)}
          {field('Preferred Language', 'preferred_language', form.preferred_language)}
          {field('Blood Group', 'blood_group', form.blood_group)}
          {field('Occupation', 'occupation', form.occupation)}
        </div>

        <h3 className="section-label">Contact & Address</h3>
        <div className="info-grid">
          {field('Address', 'address', form.address)}
          {field('City', 'city', form.city)}
          {field('State', 'state', form.state)}
          {field('Pincode', 'pincode', form.pincode)}
          {field('Alternate Phone', 'alternate_phone', form.alternate_phone)}
          {selectField('Preferred Contact Method', 'preferred_contact_method', form.preferred_contact_method, ['email', 'sms', 'call', 'whatsapp'])}
          {checkboxField('Email Notifications', 'email_notifications_enabled', form.email_notifications_enabled)}
          {checkboxField('SMS Notifications', 'sms_notifications_enabled', form.sms_notifications_enabled)}
        </div>

        <h3 className="section-label">Health & Lifestyle</h3>
        <div className="info-grid">
          {field('Height (cm)', 'height_cm', form.height_cm, 'number')}
          {field('Weight (kg)', 'weight_kg', form.weight_kg, 'number')}
          {selectField('Smoking Status', 'smoking_status', form.smoking_status, ['never', 'former', 'current'])}
          {selectField('Alcohol Use', 'alcohol_use', form.alcohol_use, ['never', 'occasional', 'regular'])}
          {checkboxField('Organ Donor', 'organ_donor', form.organ_donor)}
        </div>

        <h3 className="section-label">Identification</h3>
        <div className="info-grid">
          {selectField('ID Proof Type', 'id_proof_type', form.id_proof_type, ['aadhar', 'pan', 'passport', 'voter_id', 'driving_license'])}
          {field('ID Number', 'aadhar', form.aadhar)}
        </div>

        <h3 className="section-label">Emergency Contact (Primary)</h3>
        <div className="info-grid">
          {field('Name', 'emergency_contact_name', form.emergency_contact_name)}
          {field('Phone', 'emergency_contact_phone', form.emergency_contact_phone)}
        </div>

        <h3 className="section-label">Insurance</h3>
        <div className="info-grid">
          {field('Insurance Provider', 'insurance_provider', form.insurance_provider)}
          {field('Policy Number', 'insurance_policy_no', form.insurance_policy_no)}
          {field('Policy Expiry', 'insurance_expiry', form.insurance_expiry, 'date')}
          {field('Coverage Amount (₹)', 'insurance_coverage_amount', form.insurance_coverage_amount, 'number')}
        </div>
      </div>

      {/* Additional emergency contacts */}
      <div className="card">
        <div className="card-header"><h2>Additional Emergency Contacts</h2></div>
        {contacts.length === 0 ? (
          <p className="state-text">No additional contacts added.</p>
        ) : (
          <div className="stacked-list">
            {contacts.map((c) => (
              <div className="list-item" key={c.id}>
                <div className="list-item-header">
                  <strong>{c.name} {c.is_primary && <span className="badge badge-completed">Primary</span>}</strong>
                  <button className="btn btn-sm btn-danger" onClick={() => removeContact(c.id)}>Remove</button>
                </div>
                <p className="muted">{c.relationship || '—'} · {c.phone}</p>
              </div>
            ))}
          </div>
        )}
        <form className="inline-form" onSubmit={submitContact}>
          <input className="input" placeholder="Name" value={contactForm.name}
            onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} />
          <input className="input" placeholder="Relationship" value={contactForm.relationship}
            onChange={(e) => setContactForm({ ...contactForm, relationship: e.target.value })} />
          <input className="input" placeholder="Phone" value={contactForm.phone}
            onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })} />
          <label className="checkbox-label">
            <input type="checkbox" checked={contactForm.is_primary}
              onChange={(e) => setContactForm({ ...contactForm, is_primary: e.target.checked })} />
            Primary
          </label>
          <button className="btn btn-outline" type="submit">Add Contact</button>
        </form>
      </div>

      {/* Allergies */}
      <div className="card">
        <div className="card-header"><h2>Allergies</h2></div>
        {allergies.length === 0 ? (
          <p className="state-text">No known allergies recorded.</p>
        ) : (
          <div className="stacked-list">
            {allergies.map((a) => (
              <div className="list-item" key={a.id}>
                <div className="list-item-header">
                  <strong>{a.allergen}</strong>
                  <span className={`badge badge-${a.severity === 'severe' ? 'pending' : 'completed'}`}>{a.severity}</span>
                </div>
                <p className="muted">{a.reaction || '—'}</p>
                <button className="btn btn-sm btn-danger" onClick={() => removeAllergy(a.id)}>Remove</button>
              </div>
            ))}
          </div>
        )}
        <form className="inline-form" onSubmit={submitAllergy}>
          <input className="input" placeholder="Allergen (e.g. Penicillin)" value={allergyForm.allergen}
            onChange={(e) => setAllergyForm({ ...allergyForm, allergen: e.target.value })} />
          <input className="input" placeholder="Reaction" value={allergyForm.reaction}
            onChange={(e) => setAllergyForm({ ...allergyForm, reaction: e.target.value })} />
          <select className="input" value={allergyForm.severity}
            onChange={(e) => setAllergyForm({ ...allergyForm, severity: e.target.value })}>
            <option value="mild">Mild</option>
            <option value="moderate">Moderate</option>
            <option value="severe">Severe</option>
          </select>
          <button className="btn btn-outline" type="submit">Add Allergy</button>
        </form>
      </div>
    </div>
  );
};

export default ProfileTab;