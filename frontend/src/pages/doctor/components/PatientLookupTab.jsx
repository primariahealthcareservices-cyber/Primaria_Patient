import { useState } from 'react';
import {
  getPatientProfile, createConsultation, createPrescription,
  createLabRequest, createRadiologyRequest, addVitals,
} from '../../../services/doctorService';

const PatientLookupTab = () => {
  const [patientId, setPatientId] = useState('');
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const [consultation, setConsultation] = useState({ symptoms: '', diagnosis: '', notes: '' });
  const [rx, setRx] = useState({ medicine: '', dosage: '', frequency: '', duration: '', instructions: '' });
  const [labTest, setLabTest] = useState('');
  const [scanType, setScanType] = useState('');
  const [vitals, setVitals] = useState({
    blood_pressure: '', heart_rate: '', blood_glucose: '', bmi: '', oxygen_saturation: '', temperature: '',
  });

  const search = async () => {
    if (!patientId) return;
    setLoading(true);
    setMsg('');
    try {
      const data = await getPatientProfile(patientId);
      setProfile(data);
    } catch {
      setProfile(null);
      setMsg('Patient not found.');
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => search();

  const submitConsultation = async (e) => {
    e.preventDefault();
    await createConsultation({ patient_id: Number(patientId), ...consultation });
    setConsultation({ symptoms: '', diagnosis: '', notes: '' });
    refresh();
  };

  const submitPrescription = async (e) => {
    e.preventDefault();
    await createPrescription({
      patient_id: Number(patientId),
      medicines: [{ name: rx.medicine, dosage: rx.dosage, frequency: rx.frequency, duration: rx.duration }],
      instructions: rx.instructions,
    });
    setRx({ medicine: '', dosage: '', frequency: '', duration: '', instructions: '' });
    refresh();
  };

  const submitLab = async (e) => {
    e.preventDefault();
    await createLabRequest({ patient_id: Number(patientId), test_name: labTest });
    setLabTest('');
    refresh();
  };

  const submitRadiology = async (e) => {
    e.preventDefault();
    await createRadiologyRequest({ patient_id: Number(patientId), scan_type: scanType });
    setScanType('');
    refresh();
  };

  const submitVitals = async (e) => {
    e.preventDefault();
    await addVitals({ patient_id: Number(patientId), ...vitals });
    setVitals({ blood_pressure: '', heart_rate: '', blood_glucose: '', bmi: '', oxygen_saturation: '', temperature: '' });
    refresh();
  };

  return (
    <div>
      <div className="card">
        <div className="card-header"><h2>Find Patient</h2></div>
        <div className="form-grid">
          <input
            placeholder="Patient ID"
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
          />
        </div>
        <button className="btn" onClick={search}>Search</button>
        {msg && <p className="state-text">{msg}</p>}
      </div>

      {loading && <p className="state-text">Loading...</p>}

      {profile && (
        <>
          <div className="card">
            <div className="card-header"><h2>{profile.profile.name}</h2></div>
            <p className="muted">
              {profile.profile.email} · {profile.profile.gender || '—'} · {profile.profile.blood_group || '—'}
            </p>
          </div>

          <div className="card">
            <div className="card-header"><h2>New Consultation</h2></div>
            <form onSubmit={submitConsultation}>
              <div className="form-grid">
                <input placeholder="Symptoms" value={consultation.symptoms}
                  onChange={(e) => setConsultation({ ...consultation, symptoms: e.target.value })} />
                <input placeholder="Diagnosis" value={consultation.diagnosis}
                  onChange={(e) => setConsultation({ ...consultation, diagnosis: e.target.value })} />
                <textarea placeholder="Notes" value={consultation.notes}
                  onChange={(e) => setConsultation({ ...consultation, notes: e.target.value })} />
              </div>
              <button className="btn" type="submit">Save Consultation</button>
            </form>
          </div>

          <div className="card">
            <div className="card-header"><h2>Prescription</h2></div>
            <form onSubmit={submitPrescription}>
              <div className="form-grid">
                <input placeholder="Medicine" value={rx.medicine}
                  onChange={(e) => setRx({ ...rx, medicine: e.target.value })} />
                <input placeholder="Dosage" value={rx.dosage}
                  onChange={(e) => setRx({ ...rx, dosage: e.target.value })} />
                <input placeholder="Frequency" value={rx.frequency}
                  onChange={(e) => setRx({ ...rx, frequency: e.target.value })} />
                <input placeholder="Duration" value={rx.duration}
                  onChange={(e) => setRx({ ...rx, duration: e.target.value })} />
                <textarea placeholder="Instructions" value={rx.instructions}
                  onChange={(e) => setRx({ ...rx, instructions: e.target.value })} />
              </div>
              <button className="btn" type="submit">Save Prescription</button>
            </form>
          </div>

          <div className="card">
            <div className="card-header"><h2>Lab Request</h2></div>
            <form onSubmit={submitLab}>
              <div className="form-grid">
                <input placeholder="Test name" value={labTest} onChange={(e) => setLabTest(e.target.value)} />
              </div>
              <button className="btn" type="submit">Request Lab Test</button>
            </form>
          </div>

          <div className="card">
            <div className="card-header"><h2>Radiology Request</h2></div>
            <form onSubmit={submitRadiology}>
              <div className="form-grid">
                <input placeholder="Scan type" value={scanType} onChange={(e) => setScanType(e.target.value)} />
              </div>
              <button className="btn" type="submit">Request Scan</button>
            </form>
          </div>

          <div className="card">
            <div className="card-header"><h2>Record Vitals</h2></div>
            <form onSubmit={submitVitals}>
              <div className="form-grid">
                <input placeholder="Blood Pressure" value={vitals.blood_pressure}
                  onChange={(e) => setVitals({ ...vitals, blood_pressure: e.target.value })} />
                <input placeholder="Heart Rate" type="number" value={vitals.heart_rate}
                  onChange={(e) => setVitals({ ...vitals, heart_rate: e.target.value })} />
                <input placeholder="Blood Glucose" type="number" value={vitals.blood_glucose}
                  onChange={(e) => setVitals({ ...vitals, blood_glucose: e.target.value })} />
                <input placeholder="BMI" type="number" value={vitals.bmi}
                  onChange={(e) => setVitals({ ...vitals, bmi: e.target.value })} />
                <input placeholder="Oxygen Saturation" type="number" value={vitals.oxygen_saturation}
                  onChange={(e) => setVitals({ ...vitals, oxygen_saturation: e.target.value })} />
                <input placeholder="Temperature" type="number" value={vitals.temperature}
                  onChange={(e) => setVitals({ ...vitals, temperature: e.target.value })} />
              </div>
              <button className="btn" type="submit">Save Vitals</button>
            </form>
          </div>

          <div className="card">
            <div className="card-header"><h2>Medical History</h2></div>
            {profile.medical_records.length === 0 ? (
              <p className="state-text">No records yet.</p>
            ) : (
              <table className="table">
                <thead><tr><th>Date</th><th>Diagnosis</th><th>Symptoms</th></tr></thead>
                <tbody>
                  {profile.medical_records.map((m) => (
                    <tr key={m.id}><td>{m.date}</td><td>{m.diagnosis || '—'}</td><td>{m.symptoms || '—'}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default PatientLookupTab;