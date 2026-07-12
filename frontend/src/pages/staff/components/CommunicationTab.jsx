// frontend/src/pages/staff/components/CommunicationTab.jsx
import { useEffect, useState } from 'react';
import { getPatients, sendCommunication } from '../../../services/staffService';
import './CommunicationTab.css';

const CHANNELS = [
  { key: 'sms', label: 'SMS', icon: '💬' },
  { key: 'email', label: 'Email', icon: '📧' },
  { key: 'whatsapp', label: 'WhatsApp', icon: '🟢' },
];

const TEMPLATES = [
  { label: 'Appointment Reminder', title: 'Appointment Reminder', message: 'This is a reminder for your upcoming appointment. Please arrive 15 minutes early.' },
  { label: 'Lab Ready Notification', title: 'Lab Report Ready', message: 'Your lab report is ready. Please visit the front desk or check your patient portal.' },
  { label: 'Payment Reminder', title: 'Payment Reminder', message: 'You have a pending payment on your account. Please clear it at your earliest convenience.' },
];

const CommunicationTab = () => {
  const [patients, setPatients] = useState([]);
  const [channel, setChannel] = useState('sms');
  const [patientId, setPatientId] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentLog, setSentLog] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getPatients().then(setPatients);
  }, []);

  const applyTemplate = (tpl) => {
    setTitle(tpl.title);
    setMessage(tpl.message);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!patientId || !message) {
      setError('Please select a patient and enter a message.');
      return;
    }
    setSending(true);
    setError('');
    try {
      await sendCommunication({ patient_id: Number(patientId), title, message });
      const patient = patients.find((p) => String(p.id) === String(patientId));
      setSentLog([{ id: Date.now(), patientName: patient?.name, channel, title, message }, ...sentLog]);
      setTitle('');
      setMessage('');
    } catch (err) {
      setError('Could not send this message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="communication-tab">
      <div className="communication-tab-heading">
        <h2>Patient Communication</h2>
        <p>Send reminders and updates to patients via SMS, email, or WhatsApp.</p>
      </div>

      <div className="card">
        <div className="card-header"><h3>Compose Message</h3></div>
        {error && <p className="state-text error">{error}</p>}
        <form onSubmit={submit}>
          <div className="channel-toggle">
            {CHANNELS.map((c) => (
              <button
                type="button"
                key={c.key}
                className={`channel-chip ${channel === c.key ? 'active' : ''}`}
                onClick={() => setChannel(c.key)}
              >
                <span>{c.icon}</span> {c.label}
              </button>
            ))}
          </div>

          <div className="template-row">
            {TEMPLATES.map((tpl) => (
              <button type="button" key={tpl.label} className="template-chip" onClick={() => applyTemplate(tpl)}>
                {tpl.label}
              </button>
            ))}
          </div>

          <div className="field-grid">
            <div className="field-full">
              <label>Patient</label>
              <select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                <option value="">Select patient</option>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.phone}</option>)}
              </select>
            </div>
            <div className="field-full">
              <label>Subject / Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Appointment Reminder" />
            </div>
            <div className="field-full">
              <label>Message</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type your message..." />
              <p className="communication-note">
                Messages are delivered to the patient's in-app notifications. SMS/WhatsApp/Email gateway integration can be added later.
              </p>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? 'Sending...' : `Send via ${CHANNELS.find((c) => c.key === channel)?.label}`}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header"><h3>Sent This Session</h3></div>
        {sentLog.length === 0 ? (
          <p className="state-text">Nothing sent yet in this session.</p>
        ) : (
          <div className="stacked-list">
            {sentLog.map((item) => (
              <div className="list-item" key={item.id}>
                <div className="list-item-header">
                  <strong>{item.patientName}</strong>
                  <span className="badge badge-info">{item.channel.toUpperCase()}</span>
                </div>
                <p>{item.title}</p>
                <p className="muted">{item.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CommunicationTab;