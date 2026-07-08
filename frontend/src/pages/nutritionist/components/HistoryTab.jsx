// frontend/src/pages/nutritionist/components/HistoryTab.jsx
import { useState, useEffect } from 'react';
import { getPatients, getMedicalHistory, getVitals } from '../../../services/nutritionistService';

const HistoryTab = () => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPatients().then(setPatients);
  }, []);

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
      <h2>Medical History</h2>

      <div className="patient-grid">
        {patients.map(p => (
          <div
            key={p.id}
            className={`patient-card ${selectedPatient?.id === p.id ? 'active' : ''}`}
            onClick={() => loadPatientHistory(p)}
          >
            <strong>{p.name}</strong>
            <p>{p.phone}</p>
          </div>
        ))}
      </div>

      {selectedPatient && (
        <div className="history-content">
          <h3>Records for {selectedPatient.name}</h3>

          <div className="card">
            <h4>Vital Signs (Recent)</h4>
            {loading ? <p>Loading...</p> : vitals.length > 0 ? (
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
                      <td>{new Date(v.date).toLocaleDateString()}</td>
                      <td>{v.bmi}</td>
                      <td>{v.blood_pressure}</td>
                      <td>{v.blood_glucose}</td>
                      <td>{v.heart_rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p>No vital records found.</p>}
          </div>

          <div className="card">
            <h4>Medical Records</h4>
            {loading ? <p>Loading...</p> : history.length > 0 ? (
              history.map(record => (
                <div key={record.id} className="record-item">
                  <strong>{record.date}</strong>
                  <p><strong>Diagnosis:</strong> {record.diagnosis || 'N/A'}</p>
                  <p><strong>Symptoms:</strong> {record.symptoms || 'N/A'}</p>
                  <p><strong>Notes:</strong> {record.notes || 'N/A'}</p>
                </div>
              ))
            ) : <p>No medical records found.</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryTab;