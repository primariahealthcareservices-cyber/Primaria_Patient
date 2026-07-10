// frontend/src/pages/nutritionist/components/HistoryTab.jsx
import { useState, useEffect, useMemo } from 'react';
import { getPatients, getMedicalHistory, getVitals } from '../../../services/nutritionistService';
import './HistoryTab.css';

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || '?';

const HistoryTab = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPatients().then(setPatients);
  }, []);

  const visiblePatients = useMemo(() => {
    return patients.filter((p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) || p.phone?.includes(search)
    );
  }, [patients, search]);

  const loadPatientHistory = async (patient) => {
    setSelectedPatient(patient);
    setLoading(true);

    try {
      const [histData, vitalsData] = await Promise.all([
        getMedicalHistory(patient.id),
        getVitals(patient.id)
      ]);
      setHistory(histData);
      setVitals(vitalsData);
    } catch (err) {
      console.error("Failed to load history:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="history-tab">
      <div className="history-tab-heading">
        <h2>Medical History</h2>
        <p>Review vitals and clinical records for any patient.</p>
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

      <div className="patient-grid">
        {visiblePatients.map(p => (
          <div
            key={p.id}
            className={`patient-card ${selectedPatient?.id === p.id ? 'active' : ''}`}
            onClick={() => loadPatientHistory(p)}
          >
            <div className="patient-card-avatar">{initials(p.name)}</div>
            <strong className="patient-card-name">{p.name}</strong>
            <p className="patient-card-phone">{p.phone}</p>
          </div>
        ))}
      </div>

      {selectedPatient && (
        <div className="history-content">
          <div className="history-content-heading">
            <h3>Records for {selectedPatient.name}</h3>
          </div>

          <div className="card">
            <div className="card-header"><h4>Vital Signs (Recent)</h4></div>
            {loading ? <p className="state-text">Loading...</p> : vitals.length > 0 ? (
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>BMI</th>
                    <th>Blood Pressure</th>
                    <th>Glucose</th>
                    <th>Heart Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {vitals.map(v => (
                    <tr key={v.id}>
                      <td className="table-numeric">{new Date(v.date).toLocaleDateString()}</td>
                      <td className="table-numeric">{v.bmi}</td>
                      <td className="table-numeric">{v.blood_pressure}</td>
                      <td className="table-numeric">{v.blood_glucose}</td>
                      <td className="table-numeric">{v.heart_rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="state-text">No vital records found.</p>}
          </div>

          <div className="card">
            <div className="card-header"><h4>Medical Records</h4></div>
            {loading ? <p className="state-text">Loading...</p> : history.length > 0 ? (
              history.map(record => (
                <div key={record.id} className="record-item">
                  <strong>{record.date}</strong>
                  <p><strong>Diagnosis:</strong> {record.diagnosis || 'N/A'}</p>
                  <p><strong>Symptoms:</strong> {record.symptoms || 'N/A'}</p>
                  <p><strong>Notes:</strong> {record.notes || 'N/A'}</p>
                </div>
              ))
            ) : <p className="state-text">No medical records found.</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryTab;