import { useEffect, useMemo, useState } from 'react';
import {
  getMyPatients, getPatientProfile, createConsultation, createPrescription,
  createLabRequest, createRadiologyRequest, addVitals,
} from '../../../services/doctorService';
import './PatientLookupTab.css';

const SECTIONS = [
  { key: 'summary', label: 'Summary' },
  { key: 'consultation', label: 'Consultation' },
  { key: 'prescription', label: 'Prescriptions' },
  { key: 'labs', label: 'Labs & Scans' },
  { key: 'vitals', label: 'Vitals' },
];

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || '?';

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString() : '—');

const PatientLookupTab = () => {
  const [myPatients, setMyPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [manualId, setManualId] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [error, setError] = useState('');
  const [section, setSection] = useState('summary');

  const [consultation, setConsultation] = useState({ symptoms: '', diagnosis: '', notes: '' });
  const [rx, setRx] = useState({ medicine: '', dosage: '', frequency: '', duration: '', instructions: '' });
  const [labTest, setLabTest] = useState('');
  const [scanType, setScanType] = useState('');
  const [vitals, setVitals] = useState({
    blood_pressure: '', heart_rate: '', blood_glucose: '', bmi: '', oxygen_saturation: '', temperature: '',
  });

  useEffect(() => {
    getMyPatients().then(setMyPatients).finally(() => setLoadingList(false));
  }, []);

  const visiblePatients = useMemo(() => {
    if (!search) return myPatients;
    const s = search.toLowerCase();
    return myPatients.filter((p) => p.name?.toLowerCase().includes(s) || p.phone?.includes(search));
  }, [myPatients, search]);

  const loadPatient = async (id) => {
    if (!id) return;
    setSelectedId(id);
    setLoadingProfile(true);
    setError('');
    setSection('summary');
    try {
      const data = await getPatientProfile(id);
      setProfile(data);
    } catch {
      setProfile(null);
      setError('Patient not found.');
    } finally {
      setLoadingProfile(false);
    }
  };

  const refresh = () => selectedId && loadPatient(selectedId);

  const submitConsultation = async (e) => {
    e.preventDefault();
    await createConsultation({ patient_id: Number(selectedId), ...consultation });
    setConsultation({ symptoms: '', diagnosis: '', notes: '' });
    refresh();
  };

  const submitPrescription = async (e) => {
    e.preventDefault();
    await createPrescription({
      patient_id: Number(selectedId),
      medicines: [{ name: rx.medicine, dosage: rx.dosage, frequency: rx.frequency, duration: rx.duration }],
      instructions: rx.instructions,
    });
    setRx({ medicine: '', dosage: '', frequency: '', duration: '', instructions: '' });
    refresh();
  };

  const submitLab = async (e) => {
    e.preventDefault();
    await createLabRequest({ patient_id: Number(selectedId), test_name: labTest });
    setLabTest('');
    refresh();
  };

  const submitRadiology = async (e) => {
    e.preventDefault();
    await createRadiologyRequest({ patient_id: Number(selectedId), scan_type: scanType });
    setScanType('');
    refresh();
  };

  const submitVitals = async (e) => {
    e.preventDefault();
    await addVitals({ patient_id: Number(selectedId), ...vitals });
    setVitals({ blood_pressure: '', heart_rate: '', blood_glucose: '', bmi: '', oxygen_saturation: '', temperature: '' });
    refresh();
  };

  return (
    <div className="lookup-tab">
      <div className="lookup-tab-heading">
        <h2>Patient Lookup</h2>
        <p>Search your patients, review history, and record new clinical entries.</p>
      </div>

      <div className="lookup-content">
        <div className="lookup-panel">
          <div className="search-field" style={{ marginBottom: '0.9rem' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search your patients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="lookup-patient-list">
            {loadingList ? (
              <p className="lookup-empty">Loading patients...</p>
            ) : visiblePatients.length === 0 ? (
              <p className="lookup-empty">No patients found yet. Once you have appointments, patients will appear here.</p>
            ) : (
              visiblePatients.map((p) => (
                <div
                  key={p.id}
                  className={`list-item ${String(selectedId) === String(p.id) ? 'selected' : ''}`}
                  onClick={() => loadPatient(p.id)}
                >
                  <strong>{p.name}</strong>
                  <p>{p.phone} · {p.visit_count} visit{p.visit_count === 1 ? '' : 's'} · Last: {fmtDate(p.last_visit)}</p>
                </div>
              ))
            )}
          </div>

          <div className="lookup-manual-entry">
            <label>Look up by Patient ID</label>
            <div className="lookup-manual-entry-row">
              <input
                placeholder="e.g. 4"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
              />
              <button className="btn btn-sm btn-outline" onClick={() => loadPatient(manualId)}>Go</button>
            </div>
          </div>
        </div>

        <div>
          {!selectedId ? (
            <div className="lookup-detail-empty">
              <div className="lookup-detail-empty-icon">🩺</div>
              <p>Select a patient to view their profile and clinical history</p>
            </div>
          ) : loadingProfile ? (
            <p className="state-text">Loading patient profile...</p>
          ) : error ? (
            <p className="state-text error">{error}</p>
          ) : profile ? (
            <>
              <div className="card">
                <div className="patient-detail-header">
                  <div className="patient-avatar">{initials(profile.profile.name)}</div>
                  <div>
                    <p className="patient-detail-name">{profile.profile.name}</p>
                    <p className="patient-detail-sub">
                      {profile.profile.email} · {profile.profile.gender || '—'} · {profile.profile.blood_group || '—'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="section-toggle">
                {SECTIONS.map((s) => (
                  <button key={s.key} className={section === s.key ? 'active' : ''} onClick={() => setSection(s.key)}>
                    {s.label}
                  </button>
                ))}
              </div>

              {section === 'summary' && (
                <div className="card">
                  <div className="card-header"><h3>Medical History</h3></div>
                  {profile.medical_records.length === 0 ? (
                    <p className="state-text">No records yet.</p>
                  ) : (
                    <table className="table">
                      <thead><tr><th>Date</th><th>Diagnosis</th><th>Symptoms</th><th>Notes</th></tr></thead>
                      <tbody>
                        {profile.medical_records.map((m) => (
                          <tr key={m.id}>
                            <td className="table-numeric">{m.date}</td>
                            <td>{m.diagnosis || '—'}</td>
                            <td className="muted">{m.symptoms || '—'}</td>
                            <td className="muted">{m.notes || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {section === 'consultation' && (
                <div className="card">
                  <div className="card-header"><h3>New Consultation</h3></div>
                  <form onSubmit={submitConsultation}>
                    <div className="field-grid">
                      <div>
                        <label>Symptoms</label>
                        <input value={consultation.symptoms} onChange={(e) => setConsultation({ ...consultation, symptoms: e.target.value })} />
                      </div>
                      <div>
                        <label>Diagnosis</label>
                        <input value={consultation.diagnosis} onChange={(e) => setConsultation({ ...consultation, diagnosis: e.target.value })} />
                      </div>
                      <div className="field-full">
                        <label>Notes</label>
                        <textarea value={consultation.notes} onChange={(e) => setConsultation({ ...consultation, notes: e.target.value })} />
                      </div>
                    </div>
                    <div className="form-actions">
                      <button className="btn btn-primary" type="submit">Save Consultation</button>
                    </div>
                  </form>
                </div>
              )}

              {section === 'prescription' && (
                <>
                  <div className="card">
                    <div className="card-header"><h3>New Prescription</h3></div>
                    <form onSubmit={submitPrescription}>
                      <div className="field-grid">
                        <div>
                          <label>Medicine</label>
                          <input value={rx.medicine} onChange={(e) => setRx({ ...rx, medicine: e.target.value })} />
                        </div>
                        <div>
                          <label>Dosage</label>
                          <input value={rx.dosage} onChange={(e) => setRx({ ...rx, dosage: e.target.value })} placeholder="e.g. 500mg" />
                        </div>
                        <div>
                          <label>Frequency</label>
                          <input value={rx.frequency} onChange={(e) => setRx({ ...rx, frequency: e.target.value })} placeholder="e.g. Twice daily" />
                        </div>
                        <div>
                          <label>Duration</label>
                          <input value={rx.duration} onChange={(e) => setRx({ ...rx, duration: e.target.value })} placeholder="e.g. 5 days" />
                        </div>
                        <div className="field-full">
                          <label>Instructions</label>
                          <textarea value={rx.instructions} onChange={(e) => setRx({ ...rx, instructions: e.target.value })} />
                        </div>
                      </div>
                      <div className="form-actions">
                        <button className="btn btn-primary" type="submit">Save Prescription</button>
                      </div>
                    </form>
                  </div>

                  <div className="card">
                    <div className="card-header"><h3>Prescription History</h3></div>
                    {profile.prescriptions.length === 0 ? (
                      <p className="state-text">No prescriptions yet.</p>
                    ) : (
                      <div className="stacked-list">
                        {profile.prescriptions.map((p) => (
                          <div className="list-item" key={p.id}>
                            <div className="list-item-header">
                              <strong>{fmtDate(p.date)}</strong>
                            </div>
                            <div className="medicine-tags">
                              {p.medicines.map((m, i) => (
                                <span className="medicine-tag" key={i}>{m.name}{m.dosage ? ` · ${m.dosage}` : ''}</span>
                              ))}
                            </div>
                            {p.instructions && <p className="muted">{p.instructions}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {section === 'labs' && (
                <>
                  <div className="card">
                    <div className="card-header"><h3>Request Lab Test</h3></div>
                    <form onSubmit={submitLab}>
                      <div className="field-grid">
                        <div className="field-full">
                          <label>Test Name</label>
                          <input value={labTest} onChange={(e) => setLabTest(e.target.value)} placeholder="e.g. CBC" />
                        </div>
                      </div>
                      <div className="form-actions">
                        <button className="btn btn-primary" type="submit">Request Lab Test</button>
                      </div>
                    </form>
                  </div>

                  <div className="card">
                    <div className="card-header"><h3>Request Radiology Scan</h3></div>
                    <form onSubmit={submitRadiology}>
                      <div className="field-grid">
                        <div className="field-full">
                          <label>Scan Type</label>
                          <input value={scanType} onChange={(e) => setScanType(e.target.value)} placeholder="e.g. Chest X-Ray" />
                        </div>
                      </div>
                      <div className="form-actions">
                        <button className="btn btn-primary" type="submit">Request Scan</button>
                      </div>
                    </form>
                  </div>

                  <div className="card">
                    <div className="card-header"><h3>Lab Reports</h3></div>
                    {profile.lab_reports.length === 0 ? (
                      <p className="state-text">No lab reports yet.</p>
                    ) : (
                      <table className="table">
                        <thead><tr><th>Date</th><th>Test</th><th>Result</th><th>Status</th></tr></thead>
                        <tbody>
                          {profile.lab_reports.map((r) => (
                            <tr key={r.id}>
                              <td className="table-numeric">{r.date}</td>
                              <td>{r.test_name}</td>
                              <td className="muted">{r.result || '—'}</td>
                              <td><span className={`badge ${r.status === 'completed' ? 'badge-completed' : 'badge-pending'}`}>{r.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>

                  <div className="card">
                    <div className="card-header"><h3>Radiology Reports</h3></div>
                    {profile.radiology_reports.length === 0 ? (
                      <p className="state-text">No radiology reports yet.</p>
                    ) : (
                      <table className="table">
                        <thead><tr><th>Date</th><th>Scan</th><th>Findings</th><th>Status</th></tr></thead>
                        <tbody>
                          {profile.radiology_reports.map((r) => (
                            <tr key={r.id}>
                              <td className="table-numeric">{r.date}</td>
                              <td>{r.scan_type}</td>
                              <td className="muted">{r.findings || '—'}</td>
                              <td><span className={`badge ${r.status === 'completed' ? 'badge-completed' : 'badge-pending'}`}>{r.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </>
              )}

              {section === 'vitals' && (
                <>
                  <div className="card">
                    <div className="card-header"><h3>Record Vitals</h3></div>
                    <form onSubmit={submitVitals}>
                      <div className="field-grid">
                        <div>
                          <label>Blood Pressure</label>
                          <input value={vitals.blood_pressure} onChange={(e) => setVitals({ ...vitals, blood_pressure: e.target.value })} placeholder="e.g. 120/80" />
                        </div>
                        <div>
                          <label>Heart Rate</label>
                          <input type="number" value={vitals.heart_rate} onChange={(e) => setVitals({ ...vitals, heart_rate: e.target.value })} />
                        </div>
                        <div>
                          <label>Blood Glucose</label>
                          <input type="number" value={vitals.blood_glucose} onChange={(e) => setVitals({ ...vitals, blood_glucose: e.target.value })} />
                        </div>
                        <div>
                          <label>BMI</label>
                          <input type="number" value={vitals.bmi} onChange={(e) => setVitals({ ...vitals, bmi: e.target.value })} />
                        </div>
                        <div>
                          <label>Oxygen Saturation</label>
                          <input type="number" value={vitals.oxygen_saturation} onChange={(e) => setVitals({ ...vitals, oxygen_saturation: e.target.value })} />
                        </div>
                        <div>
                          <label>Temperature</label>
                          <input type="number" value={vitals.temperature} onChange={(e) => setVitals({ ...vitals, temperature: e.target.value })} />
                        </div>
                      </div>
                      <div className="form-actions">
                        <button className="btn btn-primary" type="submit">Save Vitals</button>
                      </div>
                    </form>
                  </div>

                  <div className="card">
                    <div className="card-header"><h3>Vitals History</h3></div>
                    {profile.vitals.length === 0 ? (
                      <p className="state-text">No vitals recorded yet.</p>
                    ) : (
                      <table className="table">
                        <thead><tr><th>Date</th><th>BP</th><th>HR</th><th>Glucose</th><th>BMI</th><th>SpO2</th><th>Temp</th></tr></thead>
                        <tbody>
                          {profile.vitals.map((v) => (
                            <tr key={v.id}>
                              <td className="table-numeric">{fmtDate(v.date)}</td>
                              <td className="table-numeric">{v.blood_pressure || '—'}</td>
                              <td className="table-numeric">{v.heart_rate ?? '—'}</td>
                              <td className="table-numeric">{v.blood_glucose ?? '—'}</td>
                              <td className="table-numeric">{v.bmi ?? '—'}</td>
                              <td className="table-numeric">{v.oxygen_saturation ?? '—'}</td>
                              <td className="table-numeric">{v.temperature ?? '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default PatientLookupTab;