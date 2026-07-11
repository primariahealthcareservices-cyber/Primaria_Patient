// frontend/src/pages/staff/components/DoctorScheduleTab.jsx
import { useEffect, useState } from 'react';
import { getDoctorSchedule } from '../../../services/staffService';
import './DoctorScheduleTab.css';

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || 'D';

const fmtTime = (iso) => (iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'None left today');

const DoctorScheduleTab = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDoctorSchedule().then(setDoctors).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading doctor schedules...</p>;

  return (
    <div className="doctor-schedule-tab">
      <div className="doctor-schedule-heading">
        <h2>Doctor Schedule</h2>
        <p>Today's availability and appointment load across departments.</p>
      </div>

      {doctors.length === 0 ? (
        <p className="state-text">No doctors found.</p>
      ) : (
        <div className="doctor-grid">
          {doctors.map((d) => (
            <div className="doctor-card" key={d.id}>
              <div className="doctor-card-top">
                <div className="doctor-avatar">{initials(d.name)}</div>
                <div>
                  <p className="doctor-card-name">Dr. {d.name}</p>
                  <p className="doctor-card-dept">{d.department} · {d.specialization}</p>
                </div>
              </div>
              <div className="doctor-card-stats">
                <span>Today: <strong>{d.today_appointment_count}</strong></span>
                <span>Next: <strong>{fmtTime(d.next_appointment_time)}</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorScheduleTab;