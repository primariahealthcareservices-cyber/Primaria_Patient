import { useEffect, useState } from 'react';
import { getLabReports } from '../../../services/patientService';

const LabReportsTab = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLabReports().then(setReports).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading lab reports...</p>;

  return (
    <div className="card">
      <div className="card-header"><h2>Laboratory Reports</h2></div>
      {reports.length === 0 ? (
        <p className="state-text">No lab reports available.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Test</th><th>Result</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td>{r.test_name}</td>
                <td>{r.result || 'Pending'}</td>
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

export default LabReportsTab;