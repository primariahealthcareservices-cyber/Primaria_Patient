import { useEffect, useState } from 'react';
import { getRadiologyReports } from '../../../services/patientService';

const RadiologyTab = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRadiologyReports().then(setReports).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading radiology reports...</p>;

  return (
    <div className="card">
      <div className="card-header"><h2>Radiology Reports</h2></div>
      {reports.length === 0 ? (
        <p className="state-text">No radiology reports available.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Scan</th><th>Findings</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td>{r.scan_type}</td>
                <td>{r.findings || 'Pending'}</td>
                <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                <td>{r.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default RadiologyTab;
