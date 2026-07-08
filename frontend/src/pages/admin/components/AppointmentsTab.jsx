import { useEffect, useState } from 'react';
import { getAppointments } from '../../../services/adminService';

const AppointmentsTab = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAppointments().then(setAppointments).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading appointments...</p>;

  return (
    <div className="card">
      <div className="card-header"><h2>All Appointments</h2></div>
      {appointments.length === 0 ? (
        <p className="state-text">No appointments found.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Date</th><th>Patient</th><th>Doctor</th><th>Status</th></tr></thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id}>
                <td>{new Date(a.date).toLocaleString()}</td>
                <td>{a.patient_name}</td>
                <td>{a.doctor_name}</td>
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