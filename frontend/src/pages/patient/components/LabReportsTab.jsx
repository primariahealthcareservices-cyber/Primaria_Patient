import { useEffect, useState } from 'react';
import { getLabReports, downloadLabReport } from '../../../services/patientService';

const LabReportsTab = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getLabReports().then(setReports).finally(() => setLoading(false));
  }, []);

  const handleDownload = async (id) => {
    setError('');
    setDownloadingId(id);
    try {
      await downloadLabReport(id);
    } catch (err) {
      setError(err.message || 'Could not download report.');
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) return <p className="state-text">Loading lab reports...</p>;

  return (
    <div className="card">
      <div className="card-header"><h2>Laboratory Reports</h2></div>
      {error && <p className="state-text error">{error}</p>}
      {reports.length === 0 ? (
        <p className="state-text">No lab reports available.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Test</th><th>Result</th><th>Status</th><th>Date</th><th>File</th></tr></thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td>{r.test_name}</td>
                <td>{r.result || 'Pending'}</td>
                <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                <td>{r.date}</td>
                <td>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => handleDownload(r.id)}
                    disabled={!r.file_url || downloadingId === r.id}
                  >
                    {downloadingId === r.id ? 'Downloading...' : r.file_url ? '⬇ Download' : 'Not available'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default LabReportsTab;