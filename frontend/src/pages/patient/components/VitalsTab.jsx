import { useEffect, useState } from 'react';
import { getVitals } from '../../../services/patientService';

const VitalsTab = () => {
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getVitals().then(setVitals).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading health data...</p>;

  return (
    <div className="card">
      <div className="card-header"><h2>Health Monitoring</h2></div>
      {vitals.length === 0 ? (
        <p className="state-text">No health records yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Date</th><th>BP</th><th>Heart Rate</th><th>Glucose</th><th>BMI</th><th>SpO2</th></tr>
          </thead>
          <tbody>
            {vitals.map((v) => (
              <tr key={v.id}>
                <td>{new Date(v.date).toLocaleDateString()}</td>
                <td>{v.blood_pressure || '—'}</td>
                <td>{v.heart_rate ?? '—'}</td>
                <td>{v.blood_glucose ?? '—'}</td>
                <td>{v.bmi ?? '—'}</td>
                <td>{v.oxygen_saturation ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default VitalsTab;