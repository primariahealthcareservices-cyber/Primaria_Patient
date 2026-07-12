import { useEffect, useMemo, useState } from 'react';
import { getAppointments, updateAppointmentStatus } from '../../../services/doctorService';
import './AppointmentsTab.css';

const STATUS_FILTERS = [
  { key: '', label: 'All' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const AppointmentsTab = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    getAppointments(filter || undefined).then(setAppointments).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const visibleAppointments = useMemo(() => {
    if (!search) return appointments;
    const s = search.toLowerCase();
    return appointments.filter((a) => a.patient_name?.toLowerCase().includes(s));
  }, [appointments, search]);

  const handleStatusChange = async (id, status) => {
    await updateAppointmentStatus(id, status);
    load();
  };

  return (
    <div className="appointments-tab">
      <div className="appointments-tab-heading">
        <h2>Appointments</h2>
        <p>Manage your scheduled, completed, and cancelled visits.</p>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by patient name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-chips">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.key}
              className={`filter-chip ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <p className="results-count">{visibleAppointments.length} of {appointments.length} appointments</p>

      <div className="card">
        {loading ? (
          <p className="state-text">Loading appointments...</p>
        ) : visibleAppointments.length === 0 ? (
          <p className="state-text">No appointments found.</p>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Date</th><th>Patient</th><th>Reason</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {visibleAppointments.map((a) => (
                <tr key={a.id}>
                  <td className="table-numeric">{new Date(a.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</td>
                  <td>{a.patient_name}</td>
                  <td className="muted">{a.reason || '—'}</td>
                  <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                  <td>
                    {a.status === 'scheduled' && (
                      <div className="appointment-actions-cell">
                        <button className="btn btn-sm btn-success" onClick={() => handleStatusChange(a.id, 'completed')}>Complete</button>
                        <button className="btn btn-sm btn-danger-outline" onClick={() => handleStatusChange(a.id, 'cancelled')}>Cancel</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AppointmentsTab;