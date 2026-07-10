import { useEffect, useState } from 'react';
import { getDashboardSummary } from '../../../services/nutritionistService';
import './DashboardHome.css';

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
      .catch(() => setError('Could not load your dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading your dashboard...</p>;
  if (error) return <p className="state-text error">{error}</p>;
  if (!data) return null;

  const { stats, high_risk_patients, recent_diet_entries, recent_patients, recent_notifications } = data;

  return (
    <div className="dashboard-home">
      <div className="dashboard-home-intro">
        <div>
          <h2>Overview</h2>
          <p>A snapshot of your patients and their nutrition plans today.</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="stats-grid">
        <StatCard
          icon="👥"
          label="Total Patients"
          value={stats.total_patients}
        />
        <StatCard
          icon="🥗"
          label="Patients With Diet Plans"
          value={stats.patients_with_diet_plans}
          sub={`${stats.patients_without_diet_plans} not yet assigned`}
        />
        <StatCard
          icon="⚖"
          label="Average BMI"
          value={stats.average_bmi ?? '—'}
          sub={stats.average_bmi ? (stats.average_bmi < 25 ? 'Normal range' : 'Above normal') : 'No data yet'}
        />
        <StatCard
          icon="🩺"
          label="High Risk Patients"
          value={stats.high_risk_patients_count}
          sub="BMI, glucose or BP flagged"
        />
        <StatCard
          icon="📋"
          label="Diet Entries Created"
          value={stats.total_diet_entries_created}
        />
        <StatCard
          icon="🔔"
          label="Unread Notifications"
          value={stats.unread_notifications}
        />
      </div>

      <div className="dashboard-grid-2">
        {/* High risk patients */}
        <div className="card">
          <div className="card-header"><h2>High Risk Patients</h2></div>
          {high_risk_patients.length === 0 ? (
            <p className="state-text">No high-risk patients flagged right now.</p>
          ) : (
            <div className="stacked-list">
              {high_risk_patients.map((p) => (
                <div className="list-item" key={p.id}>
                  <div className="list-item-header">
                    <strong>{p.name}</strong>
                    <span className="badge badge-risk">Review</span>
                  </div>
                  <p className="muted">
                    BMI: {p.bmi ?? '—'} · BP: {p.blood_pressure ?? '—'} · Glucose: {p.blood_glucose ?? '—'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent diet entries */}
        <div className="card">
          <div className="card-header"><h2>Recently Added Diet Entries</h2></div>
          {recent_diet_entries.length === 0 ? (
            <p className="state-text">You haven't added any diet entries yet.</p>
          ) : (
            <div className="stacked-list">
              {recent_diet_entries.map((e) => (
                <div className="list-item" key={e.id}>
                  <div className="list-item-header">
                    <strong>{e.patient_name}</strong>
                    <span className="muted">{e.time_slot}</span>
                  </div>
                  <p>{e.food_item} — {e.quantity}</p>
                  {e.disease && (
                    <div className="diet-entry-meta">
                      <span className="badge badge-info">{e.disease}</span>
                    </div>
                  )}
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
          <button className="btn btn-outline" onClick={() => onNavigate('patients')}>🥗 New Diet Plan</button>
          <button className="btn btn-outline" onClick={() => onNavigate('patients')}>🔍 Search Patient</button>
          <button className="btn btn-outline" onClick={() => onNavigate('history')}>📖 Medical History</button>
          <button className="btn btn-outline" onClick={() => onNavigate('reports')}>📊 Analytics & Reports</button>
          <button className="btn btn-outline" onClick={() => onNavigate('notifications')}>🔔 Notifications</button>
        </div>
      </div>

      <div className="dashboard-grid-2">
        {/* Recent patients */}
        <div className="card">
          <div className="card-header"><h2>Recently Registered Patients</h2></div>
          {recent_patients.length === 0 ? (
            <p className="state-text">No patients yet.</p>
          ) : (
            <div className="stacked-list">
              {recent_patients.map((p) => (
                <div className="list-item" key={p.id}>
                  <div className="list-item-header">
                    <strong>{p.name}</strong>
                    <span className={`badge ${p.has_diet_plan ? 'badge-completed' : 'badge-pending'}`}>
                      {p.has_diet_plan ? 'Has Diet Plan' : 'No Diet Plan'}
                    </span>
                  </div>
                  <p className="muted">{p.phone}</p>
                </div>
              ))}
            </div>
          )}
        </div>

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
      </div>
    </div>
  );
};

export default DashboardHome;