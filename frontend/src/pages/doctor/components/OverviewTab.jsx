import { useEffect, useState } from 'react';
import { getOverview } from '../../../services/doctorService';

const OverviewTab = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOverview().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading overview...</p>;
  if (!data) return <p className="state-text">Could not load overview.</p>;

  return (
    <div>
      <div className="stat-grid" style={{ marginBottom: '1.25rem' }}>
        <div className="stat-box">
          <div className="stat-value">{data.today_count}</div>
          <div className="stat-label">Today's Appointments</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{data.pending_count}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{data.completed_count}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2>Today's Schedule</h2></div>
        {data.today_appointments.length === 0 ? (
          <p className="state-text">No appointments today.</p>
        ) : (
          <table className="table">
            <thead><tr><th>Time</th><th>Patient</th><th>Reason</th><th>Status</th></tr></thead>
            <tbody>
              {data.today_appointments.map((a) => (
                <tr key={a.id}>
                  <td>{new Date(a.date).toLocaleTimeString()}</td>
                  <td>{a.patient_name}</td>
                  <td>{a.reason || '—'}</td>
                  <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default OverviewTab;