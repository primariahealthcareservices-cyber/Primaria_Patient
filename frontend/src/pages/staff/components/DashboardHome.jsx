import { useEffect, useState } from 'react';
import { getDashboardSummary } from '../../../services/staffService';
import './DashboardHome.css';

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
const fmtCurrency = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const DashboardHome = ({ onNavigate }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardSummary()
      .then(setData)
      .catch(() => setError('Could not load your dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading your dashboard...</p>;
  if (error) return <p className="state-text error">{error}</p>;
  if (!data) return null;

  const { stats, todays_appointments, waiting_queue, recent_registrations, pending_payments, recent_notifications } = data;

  return (
    <div className="dashboard-home">
      <div className="dashboard-home-intro">
        <div>
          <h2>Today at the Front Desk</h2>
          <p>Registrations, appointments, and billing at a glance.</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon="🧑‍🤝‍🧑" label="Today's Patients" value={stats.today_patients} />
        <StatCard icon="📅" label="Today's Appointments" value={stats.today_appointments} />
        <StatCard icon="✅" label="Checked-In" value={stats.checked_in_patients} />
        <StatCard icon="⏳" label="Waiting" value={stats.waiting_patients} />
        <StatCard icon="🏁" label="Completed Visits" value={stats.completed_appointments} />
        <StatCard icon="💳" label="Pending Bills" value={stats.pending_bills} />
        <StatCard icon="📝" label="New Registrations" value={stats.new_registrations} />
        <StatCard icon="🛏️" label="Admissions Today" value={stats.admissions_today} />
        <StatCard icon="🚪" label="Discharges Today" value={stats.discharges_today} />
        <StatCard icon="🧪" label="Lab Reports Uploaded" value={stats.lab_reports_uploaded} />
        <StatCard icon="🔔" label="Notifications" value={stats.unread_notifications} />
        <StatCard icon="💰" label="Revenue Today" value={fmtCurrency(stats.revenue_today)} />
      </div>

      <div className="dashboard-grid-2">
        <div className="card">
          <div className="card-header"><h2>Today's Appointments</h2></div>
          {todays_appointments.length === 0 ? (
            <p className="state-text">No appointments scheduled for today.</p>
          ) : (
            <div className="stacked-list">
              {todays_appointments.map((a) => (
                <div className="list-item" key={a.id}>
                  <div className="list-item-header">
                    <strong>{a.patient_name}</strong>
                    <span className="muted">{fmtTime(a.date)}</span>
                  </div>
                  <p className="muted">
                    Dr. {a.doctor_name} {a.token_no ? <span className="token-chip">Token #{a.token_no}</span> : null}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header"><h2>Waiting Queue</h2></div>
          {waiting_queue.length === 0 ? (
            <p className="state-text">No one is currently waiting.</p>
          ) : (
            <div className="stacked-list">
              {waiting_queue.map((a) => (
                <div className="list-item" key={a.id}>
                  <div className="list-item-header">
                    <strong>{a.patient_name}</strong>
                    {a.token_no && <span className="token-chip">Token #{a.token_no}</span>}
                  </div>
                  <p className="muted">Dr. {a.doctor_name} · Checked in {fmtTime(a.checked_in_at)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2>Quick Actions</h2></div>
        <div className="quick-actions-grid">
          <button className="btn btn-outline" onClick={() => onNavigate('registration')}>📝 Register Patient</button>
          <button className="btn btn-outline" onClick={() => onNavigate('appointments')}>📅 Book Appointment</button>
          <button className="btn btn-outline" onClick={() => onNavigate('appointments')}>✅ Check-In Patient</button>
          <button className="btn btn-outline" onClick={() => onNavigate('billing')}>💳 Generate Invoice</button>
          <button className="btn btn-outline" onClick={() => onNavigate('lab-radiology')}>🧪 Upload Lab Report</button>
          <button className="btn btn-outline" onClick={() => onNavigate('admissions')}>🛏️ Create Admission</button>
          <button className="btn btn-outline" onClick={() => onNavigate('patients')}>🔍 Search Patient</button>
        </div>
      </div>

      <div className="dashboard-grid-2">
        <div className="card">
          <div className="card-header"><h2>Recently Registered Patients</h2></div>
          {recent_registrations.length === 0 ? (
            <p className="state-text">No patients registered yet.</p>
          ) : (
            <div className="stacked-list">
              {recent_registrations.map((p) => (
                <div className="list-item" key={p.id}>
                  <div className="list-item-header">
                    <strong>{p.name}</strong>
                    <span className="badge badge-neutral">{p.blood_group || 'N/A'}</span>
                  </div>
                  <p className="muted">{p.phone}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header"><h2>Pending Payments</h2></div>
          {pending_payments.length === 0 ? (
            <p className="state-text">No pending payments right now.</p>
          ) : (
            <div className="stacked-list">
              {pending_payments.map((i) => (
                <div className="list-item" key={i.id}>
                  <div className="list-item-header">
                    <strong>{i.patient_name}</strong>
                    <span className="badge badge-pending">{fmtCurrency(i.amount)}</span>
                  </div>
                  <p className="muted">{i.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2>Recent Notifications</h2></div>
        {recent_notifications.length === 0 ? (
          <p className="state-text">You're all caught up.</p>
        ) : (
          <div className="stacked-list">
            {recent_notifications.map((n) => (
              <div className={`list-item ${!n.is_read ? 'unread' : ''}`} key={n.id}>
                <div className="list-item-header">
                  <strong>{n.title}</strong>
                  <span className="muted">{new Date(n.created_at).toLocaleDateString()}</span>
                </div>
                <p>{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardHome;