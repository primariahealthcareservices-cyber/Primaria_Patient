import { useEffect, useState } from 'react';
import { getOverview } from '../../../services/doctorService';
import './OverviewTab.css';

const StatCard = ({ icon, label, value }) => (
  <div className="stat-card">
    <div className="stat-icon">{icon}</div>
    <div className="stat-body">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  </div>
);

const fmtTime = (iso) => (iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—');

const OverviewTab = ({ onNavigate }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOverview().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading overview...</p>;
  if (!data) return <p className="state-text">Could not load overview.</p>;

  return (
    <div>
      <div className="overview-tab-intro">
        <div>
          <h2>Welcome back, Dr. {data.doctor_name?.split(' ')[0] || ''}</h2>
          <p>{data.specialization ? `${data.specialization} · ` : ''}Here's what's on your schedule.</p>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <StatCard icon="📅" label="Today's Appointments" value={data.today_count} />
        <StatCard icon="⏳" label="Pending" value={data.pending_count} />
        <StatCard icon="✅" label="Completed" value={data.completed_count} />
        <StatCard icon="🚫" label="Cancelled" value={data.cancelled_count} />
        <StatCard icon="🧑‍🤝‍🧑" label="Total Patients" value={data.total_patients} />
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
                  <td className="table-numeric">{fmtTime(a.date)}</td>
                  <td>{a.patient_name}</td>
                  <td className="muted">{a.reason || '—'}</td>
                  <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <div className="card-header"><h2>Quick Actions</h2></div>
        <div className="overview-quick-actions">
          <button className="btn btn-outline" onClick={() => onNavigate && onNavigate('appointments')}>📅 View Appointments</button>
          <button className="btn btn-outline" onClick={() => onNavigate && onNavigate('patient')}>🩺 Look Up Patient</button>
          <button className="btn btn-outline" onClick={() => onNavigate && onNavigate('notifications')}>🔔 Notifications</button>
          <button className="btn btn-outline" onClick={() => onNavigate && onNavigate('profile')}>🧑‍⚕️ My Profile</button>
        </div>
      </div>
    </div>
  );
};

export default OverviewTab;