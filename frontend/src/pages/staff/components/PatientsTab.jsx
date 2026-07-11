// frontend/src/pages/staff/components/PatientsTab.jsx
import { useEffect, useMemo, useState } from 'react';
import { getPatients } from '../../../services/staffService';
import './PatientsTab.css';

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || '?';

const Detail = ({ label, value }) => (
  <div className="detail-item">
    <span className="detail-label">{label}</span>
    <span className={`detail-value ${!value && value !== 0 ? 'empty' : ''}`}>{value || 'Not set'}</span>
  </div>
);

const PatientsTab = ({ onNavigate }) => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPatients().then(setPatients).finally(() => setLoading(false));
  }, []);

  const visiblePatients = useMemo(() => {
    if (!search) return patients;
    const s = search.toLowerCase();
    return patients.filter((p) => p.phone?.includes(search) || p.name?.toLowerCase().includes(s));
  }, [patients, search]);

  if (loading) return <p className="state-text">Loading patients...</p>;

  return (
    <div className="patients-tab">
      <div className="patients-tab-heading">
        <h2>Patients</h2>
        <p>Search the patient roster and view full profiles.</p>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or mobile number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <p className="results-count">{visiblePatients.length} of {patients.length} patients</p>

      <div className="patients-tab-content">
        <div className="patient-list-panel">
          <div className="patient-list">
            {visiblePatients.length === 0 ? (
              <p className="patient-list-empty">No patients match your search.</p>
            ) : (
              visiblePatients.map((p) => (
                <div
                  key={p.id}
                  className={`list-item ${selected?.id === p.id ? 'selected' : ''}`}
                  onClick={() => setSelected(p)}
                >
                  <strong>{p.name}</strong>
                  <p>{p.phone}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          {!selected ? (
            <div className="patient-detail-empty">
              <div className="patient-detail-empty-icon">🧑‍🤝‍🧑</div>
              <p>Select a patient from the list to view their profile</p>
            </div>
          ) : (
            <div className="card">
              <div className="patient-detail-header">
                <div className="patient-detail-identity">
                  <div className="patient-card-avatar">{initials(selected.name)}</div>
                  <div>
                    <p className="patient-detail-name">{selected.name}</p>
                    <p className="patient-detail-sub">Patient ID #{selected.id} · {selected.email}</p>
                  </div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => onNavigate && onNavigate('appointments')}>
                  📅 Assign Doctor / Book Visit
                </button>
              </div>

              <div className="detail-grid">
                <Detail label="Phone" value={selected.phone} />
                <Detail label="Date of Birth" value={selected.dob} />
                <Detail label="Gender" value={selected.gender} />
                <Detail label="Blood Group" value={selected.blood_group} />
                <Detail label="City" value={selected.city} />
                <Detail label="State" value={selected.state} />
                <Detail label="Address" value={selected.address} />
                <Detail label="Emergency Contact" value={selected.emergency_contact_name} />
                <Detail label="Emergency Phone" value={selected.emergency_contact_phone} />
                <Detail label="Insurance Provider" value={selected.insurance_provider} />
                <Detail label="Policy No." value={selected.insurance_policy_no} />
                <Detail label="Marital Status" value={selected.marital_status} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientsTab;