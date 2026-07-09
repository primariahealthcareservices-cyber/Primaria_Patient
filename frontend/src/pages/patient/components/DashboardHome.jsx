import { useEffect, useState } from 'react';
import { getDashboardSummary } from '../../../services/patientService';

const StatCard = ({ icon, label, value, sub }) => (
  <div className="stat-card">
    <div className="stat-icon">{icon}</div>
    <div className="stat-body">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  </div>
);

const DashboardHome = ({ onNavigate }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardSummary()
      .then(setData)
      .catch((err) => {
        console.error('Dashboard load failed:', err);
        const serverMsg = err?.response?.data?.msg;
        const status = err?.response?.status;
        setError(
          serverMsg
            ? `Could not load your dashboard: ${serverMsg}`
            : status
              ? `Could not load your dashboard (server returned ${status}). Check the backend console for details.`
              : 'Could not load your dashboard. Check your network connection or the backend server.'
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading your dashboard...</p>;
  if (error) return <p className="state-text error">{error}</p>;
  if (!data) return null;

  const stats = data.stats || {};
  const next_appointment = data.next_appointment || null;
  const next_due_invoice = data.next_due_invoice || null;
  const latest_vitals = data.latest_vitals || null;
  const recent_prescriptions = data.recent_prescriptions || [];
  const recent_lab_reports = data.recent_lab_reports || [];
  const recent_notifications = data.recent_notifications || [];
  const activity_timeline = data.activity_timeline || [];

  return (
    <div className="dashboard-home">
      {/* Stat cards */}
      <div className="stats-grid">
        <StatCard icon="🆔" label="Patient ID" value={data.patient_display_id ?? '—'} />
        <StatCard
          icon="📅"
          label="Upcoming Appointments"
          value={stats.upcoming_appointments_count ?? 0}
          sub={next_appointment ? `Next: ${new Date(next_appointment.date).toLocaleString()}` : 'None scheduled'}
        />
        <StatCard
          icon="💊"
          label="Active Prescriptions"
          value={stats.active_prescriptions_count ?? 0}
        />
        <StatCard
          icon="🧪"
          label="Lab Reports"
          value={stats.lab_reports_count ?? 0}
          sub={`${stats.lab_reports_pending ?? 0} Pending`}
        />
        <StatCard
          icon="🩻"
          label="Radiology Reports"
          value={stats.radiology_reports_count ?? 0}
          sub={`${stats.radiology_reports_pending ?? 0} Pending`}
        />
        <StatCard
          icon="💰"
          label="Pending Bills"
          value={`₹${(stats.pending_bills_total ?? 0).toFixed(2)}`}
          sub={next_due_invoice ? `Due ${next_due_invoice.date}` : 'All settled'}
        />
        <StatCard
          icon="🔔"
          label="Notifications"
          value={stats.unread_notifications ?? 0}
          sub="Unread messages"
        />
        {latest_vitals && (
          <>
            <StatCard icon="💓" label="Blood Pressure" value={latest_vitals.blood_pressure || '—'} sub={latest_vitals.blood_pressure_status} />
            <StatCard icon="🩸" label="Blood Sugar" value={latest_vitals.blood_glucose ? `${latest_vitals.blood_glucose} mg/dL` : '—'} sub={latest_vitals.blood_glucose_status} />
            <StatCard icon="⚖" label="BMI" value={latest_vitals.bmi ?? '—'} sub={latest_vitals.bmi_status} />
          </>
        )}
      </div>

      {/* Upcoming appointment */}
      <div className="card">
        <div className="card-header"><h2>Upcoming Appointment</h2></div>
        {next_appointment ? (
          <div className="appointment-summary">
            <div className="info-item"><span className="info-label">Doctor</span><span className="info-value">Dr. {next_appointment.doctor_name}</span></div>
            <div className="info-item"><span className="info-label">Date</span><span className="info-value">{new Date(next_appointment.date).toLocaleString()}</span></div>
            <div className="info-item"><span className="info-label">Type</span><span className="info-value capitalize">{next_appointment.type}</span></div>
            <div className="info-item"><span className="info-label">Reason</span><span className="info-value">{next_appointment.reason || '—'}</span></div>
            <div className="info-item"><span className="info-label">Status</span><span className={`badge badge-${next_appointment.status}`}>{next_appointment.status}</span></div>
          </div>
        ) : (
          <p className="state-text">No upcoming appointments. Book one from Quick Actions below.</p>
        )}
      </div>

      <div className="dashboard-grid-2">
        {/* Recent lab reports */}
        <div className="card">
          <div className="card-header"><h2>Recent Lab Reports</h2></div>
          {recent_lab_reports.length === 0 ? (
            <p className="state-text">No lab reports yet.</p>
          ) : (
            <div className="stacked-list">
              {recent_lab_reports.map((r) => (
                <div className="list-item" key={r.id}>
                  <div className="list-item-header">
                    <strong>{r.test_name}</strong>
                    <span className={`badge badge-${r.status}`}>{r.status}</span>
                  </div>
                  <p className="muted">{r.date}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active prescriptions */}
        <div className="card">
          <div className="card-header"><h2>Active Prescriptions</h2></div>
          {recent_prescriptions.length === 0 ? (
            <p className="state-text">No prescriptions yet.</p>
          ) : (
            <div className="stacked-list">
              {recent_prescriptions.map((rx) => (
                <div className="list-item" key={rx.id}>
                  <div className="list-item-header">
                    <strong>Dr. {rx.doctor_name}</strong>
                    <span className="muted">{rx.date}</span>
                  </div>
                  <p>{(rx.medicines || []).map((m) => m.name).join(', ')}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="card">
        <div className="card-header"><h2>Quick Actions</h2></div>
        <div className="quick-actions-grid">
          <button className="btn btn-outline" onClick={() => onNavigate('appointments')}>📅 Appointments</button>
          <button className="btn btn-outline" onClick={() => onNavigate('prescriptions')}>💊 Prescriptions</button>
          <button className="btn btn-outline" onClick={() => onNavigate('lab')}>🧪 Lab Reports</button>
          <button className="btn btn-outline" onClick={() => onNavigate('radiology')}>🩻 Radiology</button>
          <button className="btn btn-outline" onClick={() => onNavigate('diet')}>🥗 Diet Plan</button>
          <button className="btn btn-outline" onClick={() => onNavigate('vitals')}>❤️ Health Monitoring</button>
          <button className="btn btn-outline" onClick={() => onNavigate('billing')}>💰 Billing & Insurance</button>
          <button className="btn btn-outline" onClick={() => onNavigate('notifications')}>🔔 Notifications</button>
        </div>
      </div>

      <div className="dashboard-grid-2">
        {/* Recent notifications */}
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

        {/* Activity timeline */}
        <div className="card">
          <div className="card-header"><h2>Recent Activity</h2></div>
          {activity_timeline.length === 0 ? (
            <p className="state-text">No recent activity.</p>
          ) : (
            <ul className="timeline">
              {activity_timeline.map((e, i) => (
                <li className="timeline-item" key={i}>
                  <span className="timeline-dot" />
                  <div>
                    <strong>{e.title}</strong>
                    <p className="muted">{new Date(e.date).toLocaleDateString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;