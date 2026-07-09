import { useEffect, useState } from 'react';
import { getRadiologyReports, downloadRadiologyReport } from '../../../services/patientService';

const RadiologyTab = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getRadiologyReports().then(setReports).finally(() => setLoading(false));
  }, []);

  const handleDownload = async (id) => {
    setError('');
    setDownloadingId(id);
    try {
      await downloadRadiologyReport(id);
    } catch (err) {
      setError(err.message || 'Could not download report.');
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) return <p className="state-text">Loading radiology reports...</p>;

  return (
    <div className="card">
      <div className="card-header"><h2>Radiology Reports</h2></div>
      {error && <p className="state-text error">{error}</p>}
      {reports.length === 0 ? (
        <p className="state-text">No radiology reports available.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Scan</th><th>Findings</th><th>Status</th><th>Date</th><th>File</th></tr></thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td>{r.scan_type}</td>
                <td>{r.findings || 'Pending'}</td>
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

export default RadiologyTab;