// frontend/src/pages/staff/components/AdmissionsTab.jsx
import { useEffect, useMemo, useState } from 'react';
import { getPatients, getDoctors, getAdmissions, createAdmission, dischargeAdmission } from '../../../services/staffService';
import './AdmissionsTab.css';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'admitted', label: 'Currently Admitted' },
  { key: 'discharged', label: 'Discharged' },
];

const emptyAdmitForm = { patient_id: '', doctor_id: '', ward: '', bed: '', reason: '', notes: '' };
const emptyDischargeForm = { summary: '', final_bill_amount: '', payment_cleared: false };

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—');
const fmtCurrency = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const AdmissionsTab = () => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [filter, setFilter] = useState('admitted');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [admitForm, setAdmitForm] = useState(emptyAdmitForm);
  const [saving, setSaving] = useState(false);

  const [dischargingId, setDischargingId] = useState(null);
  const [dischargeForm, setDischargeForm] = useState(emptyDischargeForm);
  const [dischargeSaving, setDischargeSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getAdmissions().then(setAdmissions).finally(() => setLoading(false));
  };

  useEffect(() => {
    getPatients().then(setPatients);
    getDoctors().then(setDoctors);
    load();
  }, []);

  const visibleAdmissions = useMemo(() => {
    if (filter === 'all') return admissions;
    return admissions.filter((a) => a.status === filter);
  }, [admissions, filter]);

  const submitAdmit = async (e) => {
    e.preventDefault();
    if (!admitForm.patient_id) return;
    setSaving(true);
    try {
      await createAdmission({
        patient_id: Number(admitForm.patient_id),
        doctor_id: admitForm.doctor_id ? Number(admitForm.doctor_id) : null,
        ward: admitForm.ward,
        bed: admitForm.bed,
        reason: admitForm.reason,
        notes: admitForm.notes,
      });
      setAdmitForm(emptyAdmitForm);
      setShowForm(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const startDischarge = (admissionId) => {
    setDischargingId(admissionId);
    setDischargeForm(emptyDischargeForm);
  };

  const submitDischarge = async (e, admissionId) => {
    e.preventDefault();
    setDischargeSaving(true);
    try {
      await dischargeAdmission(admissionId, {
        summary: dischargeForm.summary,
        final_bill_amount: dischargeForm.final_bill_amount ? Number(dischargeForm.final_bill_amount) : null,
        payment_cleared: dischargeForm.payment_cleared,
      });
      setDischargingId(null);
      load();
    } finally {
      setDischargeSaving(false);
    }
  };

  return (
    <div className="admissions-tab">
      <div className="admissions-tab-heading">
        <h2>Admissions &amp; Discharge</h2>
        <p>Admit patients to wards and process discharge summaries.</p>
      </div>

      <div className="toolbar">
        <div className="filter-chips">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`filter-chip ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Close' : '+ Create Admission'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="card-header"><h3>New Admission</h3></div>
          <form onSubmit={submitAdmit}>
            <div className="field-grid">
              <div>
                <label>Patient</label>
                <select value={admitForm.patient_id} onChange={(e) => setAdmitForm({ ...admitForm, patient_id: e.target.value })}>
                  <option value="">Select patient</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.phone}</option>)}
                </select>
              </div>
              <div>
                <label>Assign Doctor</label>
                <select value={admitForm.doctor_id} onChange={(e) => setAdmitForm({ ...admitForm, doctor_id: e.target.value })}>
                  <option value="">Select doctor</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>Dr. {d.name} · {d.department}</option>)}
                </select>
              </div>
              <div>
                <label>Ward</label>
                <input value={admitForm.ward} onChange={(e) => setAdmitForm({ ...admitForm, ward: e.target.value })} placeholder="e.g. Cardiology Ward" />
              </div>
              <div>
                <label>Bed</label>
                <input value={admitForm.bed} onChange={(e) => setAdmitForm({ ...admitForm, bed: e.target.value })} placeholder="e.g. Bed 12A" />
              </div>
              <div className="field-full">
                <label>Reason for Admission</label>
                <input value={admitForm.reason} onChange={(e) => setAdmitForm({ ...admitForm, reason: e.target.value })} />
              </div>
              <div className="field-full">
                <label>Admission Notes</label>
                <textarea value={admitForm.notes} onChange={(e) => setAdmitForm({ ...admitForm, notes: e.target.value })} />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Admitting...' : 'Admit Patient'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p className="state-text">Loading admissions...</p>
      ) : visibleAdmissions.length === 0 ? (
        <p className="state-text">No admissions found.</p>
      ) : (
        visibleAdmissions.map((a) => (
          <div className="admission-card" key={a.id}>
            <div className="admission-card-top">
              <div>
                <p className="admission-card-name">{a.patient_name}</p>
                <p className="admission-card-sub">{a.reason || 'No reason specified'}</p>
              </div>
              <span className={`badge ${a.status === 'admitted' ? 'badge-info' : 'badge-completed'}`}>
                {a.status === 'admitted' ? 'Admitted' : 'Discharged'}
              </span>
            </div>

            <div className="admission-meta-row">
              <span className="admission-meta-chip">Doctor: <strong>{a.doctor_name ? `Dr. ${a.doctor_name}` : 'Unassigned'}</strong></span>
              <span className="admission-meta-chip">Ward: <strong>{a.ward || '—'}</strong></span>
              <span className="admission-meta-chip">Bed: <strong>{a.bed || '—'}</strong></span>
              <span className="admission-meta-chip">Admitted: <strong>{fmtDate(a.admission_date)}</strong></span>
            </div>

            {a.status === 'admitted' && dischargingId !== a.id && (
              <button className="btn btn-sm btn-outline" onClick={() => startDischarge(a.id)}>
                🚪 Process Discharge
              </button>
            )}

            {dischargingId === a.id && (
              <div className="discharge-panel">
                <form onSubmit={(e) => submitDischarge(e, a.id)}>
                  <div className="field-grid">
                    <div className="field-full">
                      <label>Discharge Summary</label>
                      <textarea
                        value={dischargeForm.summary}
                        onChange={(e) => setDischargeForm({ ...dischargeForm, summary: e.target.value })}
                        placeholder="Condition on discharge, follow-up instructions..."
                      />
                    </div>
                    <div>
                      <label>Final Bill Amount (₹)</label>
                      <input
                        type="number" min="0"
                        value={dischargeForm.final_bill_amount}
                        onChange={(e) => setDischargeForm({ ...dischargeForm, final_bill_amount: e.target.value })}
                      />
                    </div>
                    <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '22px' }}>
                      <input
                        type="checkbox"
                        id={`paid-${a.id}`}
                        style={{ width: 'auto' }}
                        checked={dischargeForm.payment_cleared}
                        onChange={(e) => setDischargeForm({ ...dischargeForm, payment_cleared: e.target.checked })}
                      />
                      <label htmlFor={`paid-${a.id}`} style={{ margin: 0, textTransform: 'none', fontWeight: 500 }}>
                        Payment cleared
                      </label>
                    </div>
                  </div>
                  <div className="form-actions">
                    <button type="button" className="btn btn-outline" onClick={() => setDischargingId(null)} disabled={dischargeSaving}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={dischargeSaving}>
                      {dischargeSaving ? 'Saving...' : 'Confirm Discharge'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {a.discharge && (
              <div className="discharge-panel">
                <div className="discharge-summary-box">
                  Discharged {fmtDate(a.discharge.discharge_date)} · Final Bill: {fmtCurrency(a.discharge.final_bill_amount)} ·{' '}
                  {a.discharge.payment_cleared ? 'Payment Cleared' : 'Payment Pending'}
                  {a.discharge.summary && <p>{a.discharge.summary}</p>}
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default AdmissionsTab;