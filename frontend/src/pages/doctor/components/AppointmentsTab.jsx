import { useEffect, useState } from 'react';
import { getAppointments, updateAppointmentStatus } from '../../../services/doctorService';

const AppointmentsTab = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const load = () => {
    setLoading(true);
    getAppointments(filter || undefined).then(setAppointments).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const handleStatusChange = async (id, status) => {
    await updateAppointmentStatus(id, status);
    load();
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2>Appointments</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <p className="state-text">Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <p className="state-text">No appointments found.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Date</th><th>Patient</th><th>Reason</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id}>
                <td>{new Date(a.date).toLocaleString()}</td>
                <td>{a.patient_name}</td>
                <td>{a.reason || '—'}</td>
                <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                <td>
                  {a.status === 'scheduled' && (
                    <>
                      <button className="btn btn-sm" onClick={() => handleStatusChange(a.id, 'completed')}>Complete</button>{' '}
                      <button className="btn btn-outline btn-sm" onClick={() => handleStatusChange(a.id, 'cancelled')}>Cancel</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AppointmentsTab;