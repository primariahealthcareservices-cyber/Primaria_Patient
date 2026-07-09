import { useEffect, useState } from 'react';
import {
  getAppointments, getDoctors, getDepartments,
  bookAppointment, rescheduleAppointment, cancelAppointment,
} from '../../../services/patientService';

const emptyForm = { department: '', doctor_id: '', date: '', time: '', reason: '', type: 'in-person' };

const AppointmentsTab = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState(emptyForm);
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState('');
  const [bookSuccess, setBookSuccess] = useState('');

  const [rescheduleId, setRescheduleId] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [actionError, setActionError] = useState('');

  const loadAppointments = () => getAppointments().then(setAppointments);

  useEffect(() => {
    Promise.all([loadAppointments(), getDoctors(), getDepartments()])
      .then(([, docs, deps]) => { setDoctors(docs); setDepartments(deps); })
      .finally(() => setLoading(false));
  }, []);

  const filteredDoctors = form.department
    ? doctors.filter((d) => d.department === form.department)
    : doctors;

  const today = new Date().toISOString().split('T')[0];

  const handleBook = async (e) => {
    e.preventDefault();
    setBookError('');
    setBookSuccess('');

    if (!form.doctor_id || !form.date || !form.time) {
      setBookError('Please select a doctor, date, and time.');
      return;
    }

    setBooking(true);
    try {
      await bookAppointment({
        doctor_id: Number(form.doctor_id),
        date: `${form.date}T${form.time}:00`,
        reason: form.reason,
        type: form.type,
      });
      setBookSuccess('Appointment booked successfully.');
      setForm(emptyForm);
      await loadAppointments();
    } catch (err) {
      setBookError(err?.response?.data?.msg || 'Could not book appointment.');
    } finally {
      setBooking(false);
    }
  };

  const startReschedule = (appt) => {
    const d = new Date(appt.date);
    setRescheduleId(appt.id);
    setRescheduleDate(d.toISOString().split('T')[0]);
    setRescheduleTime(d.toTimeString().slice(0, 5));
    setActionError('');
  };

  const submitReschedule = async (id) => {
    if (!rescheduleDate || !rescheduleTime) return;
    setActionError('');
    try {
      await rescheduleAppointment(id, `${rescheduleDate}T${rescheduleTime}:00`);
      setRescheduleId(null);
      await loadAppointments();
    } catch (err) {
      setActionError(err?.response?.data?.msg || 'Could not reschedule appointment.');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    setActionError('');
    try {
      await cancelAppointment(id);
      await loadAppointments();
    } catch (err) {
      setActionError(err?.response?.data?.msg || 'Could not cancel appointment.');
    }
  };

  if (loading) return <p className="state-text">Loading appointments...</p>;

  return (
    <div className="appointments-tab">
      {/* Booking form */}
      <div className="card">
        <div className="card-header"><h2>Book Appointment</h2></div>
        <form className="booking-form" onSubmit={handleBook}>
          <div className="form-row">
            <select
              className="input"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value, doctor_id: '' })}
            >
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>

            <select
              className="input"
              value={form.doctor_id}
              onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
              required
            >
              <option value="">Select Doctor</option>
              {filteredDoctors.map((d) => (
                <option key={d.id} value={d.id}>
                  Dr. {d.name} — {d.specialization} (₹{d.consultation_fee})
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <input
              className="input"
              type="date"
              min={today}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
            <input
              className="input"
              type="time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              required
            />
            <select
              className="input"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="in-person">In-Person</option>
              <option value="video">Video</option>
              <option value="phone">Phone</option>
            </select>
          </div>

          <input
            className="input"
            placeholder="Reason for visit"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />

          {bookError && <p className="state-text error">{bookError}</p>}
          {bookSuccess && <p className="state-text success">{bookSuccess}</p>}

          <button className="btn btn-primary" type="submit" disabled={booking}>
            {booking ? 'Booking...' : 'Book Appointment'}
          </button>
        </form>
      </div>

      {/* Appointment list */}
      <div className="card">
        <div className="card-header"><h2>My Appointments</h2></div>
        {actionError && <p className="state-text error">{actionError}</p>}
        {appointments.length === 0 ? (
          <p className="state-text">No appointments scheduled.</p>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Date</th><th>Doctor</th><th>Reason</th><th>Type</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td>
                    {rescheduleId === a.id ? (
                      <div className="inline-reschedule">
                        <input
                          className="input"
                          type="date"
                          min={today}
                          value={rescheduleDate}
                          onChange={(e) => setRescheduleDate(e.target.value)}
                        />
                        <input
                          className="input"
                          type="time"
                          value={rescheduleTime}
                          onChange={(e) => setRescheduleTime(e.target.value)}
                        />
                      </div>
                    ) : (
                      new Date(a.date).toLocaleString()
                    )}
                  </td>
                  <td>{a.doctor_name}</td>
                  <td>{a.reason || '—'}</td>
                  <td className="capitalize">{a.type}</td>
                  <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                  <td>
                    {a.status === 'scheduled' && (
                      rescheduleId === a.id ? (
                        <div className="btn-group">
                          <button className="btn btn-sm btn-primary" onClick={() => submitReschedule(a.id)}>Save</button>
                          <button className="btn btn-sm btn-outline" onClick={() => setRescheduleId(null)}>Cancel</button>
                        </div>
                      ) : (
                        <div className="btn-group">
                          <button className="btn btn-sm btn-outline" onClick={() => startReschedule(a)}>Reschedule</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleCancel(a.id)}>Cancel</button>
                        </div>
                      )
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