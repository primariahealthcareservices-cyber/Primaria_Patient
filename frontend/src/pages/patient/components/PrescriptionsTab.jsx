import { useEffect, useState } from 'react';
import { getPrescriptions, downloadPrescriptionPdf } from '../../../services/patientService';

const PrescriptionsTab = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getPrescriptions().then(setPrescriptions).finally(() => setLoading(false));
  }, []);

  const formatMedicine = (m) => {
    const details = [m.dosage, m.frequency, m.duration].filter(Boolean).join(', ');
    return details ? `${m.name} — ${details}` : m.name;
  };

  const handleDownload = async (id) => {
    setError('');
    setDownloadingId(id);
    try {
      await downloadPrescriptionPdf(id);
    } catch (err) {
      setError(err.message || 'Could not download prescription.');
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) return <p className="state-text">Loading prescriptions...</p>;

  return (
    <div className="card">
      <div className="card-header"><h2>Prescriptions</h2></div>
      {error && <p className="state-text error">{error}</p>}
      {prescriptions.length === 0 ? (
        <p className="state-text">No prescriptions yet.</p>
      ) : (
        <div className="stacked-list">
          {prescriptions.map((rx) => (
            <div className="list-item" key={rx.id}>
              <div className="list-item-header">
                <strong>{rx.doctor_name?.startsWith('Dr.') ? rx.doctor_name : `Dr. ${rx.doctor_name}`}</strong>
                <span className="muted">{rx.date}</span>
              </div>
              <ul className="medicine-list">
                {rx.medicines.map((m, i) => (
                  <li key={i}>{formatMedicine(m)}</li>
                ))}
              </ul>
              {rx.instructions && <p className="muted">Instructions: {rx.instructions}</p>}
              <button
                className="btn btn-outline btn-sm"
                onClick={() => handleDownload(rx.id)}
                disabled={downloadingId === rx.id}
              >
                {downloadingId === rx.id ? 'Preparing PDF...' : '⬇ Download PDF'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PrescriptionsTab;