// frontend/src/pages/staff/components/AppointmentsTab.jsx
import { useEffect, useState } from 'react';
import {
  getPatients, getDoctors, getAppointments, bookAppointment,
  updateAppointment, checkInAppointment, checkOutAppointment,
} from '../../../services/staffService';
import './AppointmentsTab.css';

const todayStr = () => new Date().toISOString().slice(0, 10);
const fmtTime = (iso) => (iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—');

const STATUS_LABELS = {
  not_arrived: 'Not Arrived',
  checked_in: 'Checked In',
  in_consultation: 'In Consultation',
  completed: 'Completed',
};

const emptyForm = { patient_id: '', doctor_id: '', date: '', time: '', reason: '', type: 'in-person' };

const AppointmentsTab = () => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [date, setDate] = useState(todayStr());
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getPatients(), getDoctors()]).then(([p, d]) => {
      setPatients(p);
      setDoctors(d);
    });
  }, []);

  const loadAppointments = (day) => {
    setLoading(true);
    getAppointments(day)
      .then(setAppointments)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAppointments(date);
  }, [date]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id || !form.date || !form.time) {
      setError('Please fill in patient, doctor, date and time.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await bookAppointment({
        patient_id: Number(form.patient_id),
        doctor_id: Number(form.doctor_id),
        date: `${form.date} ${form.time}:00`,
        reason: form.reason,
        type: form.type,
      });
      setForm(emptyForm);
      setShowForm(false);
      if (form.date === date) loadAppointments(date);
      else setDate(form.date);
    } catch (err) {
      setError('Could not book this appointment. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const cancelAppointment = async (id) => {
    await updateAppointment(id, { status: 'cancelled' });
    loadAppointments(date);
  };

  const doCheckIn = async (id) => {
    await checkInAppointment(id);
    loadAppointments(date);
  };

  const doCheckOut = async (id) => {
    await checkOutAppointment(id);
    loadAppointments(date);
  };

  return (
    <div className="appointments-tab">
      <div className="appointments-tab-heading">
        <h2>Appointments</h2>
        <p>Book, check-in, and manage today's patient visits.</p>
      </div>

      <div className="toolbar">
        <input
          type="date"
          className="date-picker"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Close' : '+ Book Appointment'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="card-header"><h3>New Appointment</h3></div>
          {error && <p className="state-text error">{error}</p>}
          <form onSubmit={submit}>
            <div className="field-grid">
              <div>
                <label>Patient</label>
                <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })}>
                  <option value="">Select patient</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} · {p.phone}</option>
                  ))}
                </select>
              </div>
              <div>
                <label>Doctor</label>
                <select value={form.doctor_id} onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}>
                  <option value="">Select doctor</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>Dr. {d.name} · {d.department}</option>
                  ))}
                </select>
              </div>
              <div>
                <label>Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div>
                <label>Time</label>
                <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
              </div>
              <div>
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="in-person">In-Person</option>
                  <option value="video">Video</option>
                  <option value="phone">Phone</option>
                </select>
              </div>
              <div className="field-full">
                <label>Reason for Visit</label>
                <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="e.g. Follow-up consultation" />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Booking...' : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3>Appointments — {new Date(date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</h3>
          <span className="muted">{appointments.length} scheduled</span>
        </div>
        {loading ? (
          <p className="state-text">Loading appointments...</p>
        ) : appointments.length === 0 ? (
          <p className="state-text">No appointments for this date.</p>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Time</th><th>Patient</th><th>Doctor</th><th>Status</th><th>Visit</th><th></th></tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td className="table-numeric">{fmtTime(a.date)}</td>
                  <td>
                    <div className="appointment-row-meta">
                      {a.patient_name}
                      {a.token_no && <span className="badge badge-neutral">#{a.token_no}</span>}
                    </div>
                  </td>
                  <td>Dr. {a.doctor_name}</td>
                  <td><span className={`badge status-${a.check_in_status}`}>{STATUS_LABELS[a.check_in_status]}</span></td>
                  <td>
                    <span className={`badge ${a.status === 'cancelled' ? 'badge-risk' : a.status === 'completed' ? 'badge-completed' : 'badge-pending'}`}>
                      {a.status}
                    </span>
                  </td>
                  <td>
                    <div className="appointment-actions">
                      {a.check_in_status === 'not_arrived' && a.status !== 'cancelled' && (
                        <button className="btn btn-sm btn-outline" onClick={() => doCheckIn(a.id)}>Check-In</button>
                      )}
                      {a.check_in_status === 'checked_in' && (
                        <button className="btn btn-sm btn-success" onClick={() => doCheckOut(a.id)}>Check-Out</button>
                      )}
                      {a.status === 'scheduled' && (
                        <button className="btn btn-sm btn-danger-outline" onClick={() => cancelAppointment(a.id)}>Cancel</button>
                      )}
                    </div>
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