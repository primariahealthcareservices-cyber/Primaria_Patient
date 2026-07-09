import { useEffect, useState } from 'react';
import { getPrescriptions } from '../../../services/patientService';

const PrescriptionsTab = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPrescriptions().then(setPrescriptions).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading prescriptions...</p>;

  return (
    <div className="card">
      <div className="card-header"><h2>Prescriptions</h2></div>
      {prescriptions.length === 0 ? (
        <p className="state-text">No prescriptions yet.</p>
      ) : (
        <div className="stacked-list">
          {prescriptions.map((rx) => (
            <div className="list-item" key={rx.id}>
              <div className="list-item-header">
                <strong>Dr. {rx.doctor_name}</strong>
                <span className="muted">{rx.date}</span>
              </div>
              <ul className="medicine-list">
                {rx.medicines.map((m, i) => (
                  // <li key={i}>{m.name} — {m.dosage}, {m.frequency}, {m.duration}</li>
                  <li key={i}>
    {m.name}
</li>
                ))}
              </ul>
              {rx.instructions && <p className="muted">Instructions: {rx.instructions}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PrescriptionsTab;