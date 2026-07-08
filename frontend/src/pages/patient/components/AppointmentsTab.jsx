import { useEffect, useState } from 'react';
import { getAppointments } from '../../../services/patientService';

const AppointmentsTab = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAppointments().then(setAppointments).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading appointments...</p>;

  return (
    <div className="card">
      <div className="card-header"><h2>My Appointments</h2></div>
      {appointments.length === 0 ? (
        <p className="state-text">No appointments scheduled.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Date</th><th>Doctor</th><th>Reason</th><th>Type</th><th>Status</th></tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id}>
                <td>{new Date(a.date).toLocaleString()}</td>
                <td>{a.doctor_name}</td>
                <td>{a.reason || '—'}</td>
                <td className="capitalize">{a.type}</td>
                <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AppointmentsTab;
