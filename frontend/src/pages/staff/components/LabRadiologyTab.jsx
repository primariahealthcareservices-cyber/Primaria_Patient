// frontend/src/pages/staff/components/LabRadiologyTab.jsx
import { useEffect, useState } from 'react';
import {
  getPatients, getLabReports, createLabReport, updateLabReport,
  getRadiologyReports, createRadiologyReport, updateRadiologyReport,
} from '../../../services/staffService';
import './LabRadiologyTab.css';

const emptyLabForm = { patient_id: '', test_name: '', result: '', file_url: '' };
const emptyRadForm = { patient_id: '', scan_type: '', findings: '', file_url: '' };

const LabRadiologyTab = () => {
  const [type, setType] = useState('lab');
  const [patients, setPatients] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [radReports, setRadReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [labForm, setLabForm] = useState(emptyLabForm);
  const [radForm, setRadForm] = useState(emptyRadForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([getLabReports(), getRadiologyReports()])
      .then(([labs, rads]) => {
        setLabReports(labs);
        setRadReports(rads);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getPatients().then(setPatients);
    load();
  }, []);

  const reports = type === 'lab' ? labReports : radReports;

  const submitLab = async (e) => {
    e.preventDefault();
    if (!labForm.patient_id || !labForm.test_name) return;
    setSaving(true);
    try {
      await createLabReport({
        patient_id: Number(labForm.patient_id),
        test_name: labForm.test_name,
        result: labForm.result,
        file_url: labForm.file_url || null,
        status: labForm.file_url || labForm.result ? 'completed' : 'pending',
      });
      setLabForm(emptyLabForm);
      setShowForm(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const submitRadiology = async (e) => {
    e.preventDefault();
    if (!radForm.patient_id || !radForm.scan_type) return;
    setSaving(true);
    try {
      await createRadiologyReport({
        patient_id: Number(radForm.patient_id),
        scan_type: radForm.scan_type,
        findings: radForm.findings,
        file_url: radForm.file_url || null,
        status: radForm.file_url || radForm.findings ? 'completed' : 'pending',
      });
      setRadForm(emptyRadForm);
      setShowForm(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const markLabReady = async (id) => {
    await updateLabReport(id, { status: 'completed' });
    load();
  };

  const markRadReady = async (id) => {
    await updateRadiologyReport(id, { status: 'completed' });
    load();
  };

  return (
    <div className="lab-tab">
      <div className="lab-tab-heading">
        <h2>Lab &amp; Radiology Reports</h2>
        <p>Upload results and notify patients when reports are ready.</p>
      </div>

      <div className="report-type-toggle">
        <button className={type === 'lab' ? 'active' : ''} onClick={() => { setType('lab'); setShowForm(false); }}>
          Laboratory Reports
        </button>
        <button className={type === 'radiology' ? 'active' : ''} onClick={() => { setType('radiology'); setShowForm(false); }}>
          Radiology Reports
        </button>
      </div>

      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Close' : `+ Upload ${type === 'lab' ? 'Lab Report' : 'Scan Report'}`}
        </button>
      </div>

      {showForm && type === 'lab' && (
        <div className="card">
          <div className="card-header"><h3>New Lab Report</h3></div>
          <form onSubmit={submitLab}>
            <div className="field-grid">
              <div>
                <label>Patient</label>
                <select value={labForm.patient_id} onChange={(e) => setLabForm({ ...labForm, patient_id: e.target.value })}>
                  <option value="">Select patient</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label>Test Name</label>
                <input value={labForm.test_name} onChange={(e) => setLabForm({ ...labForm, test_name: e.target.value })} placeholder="e.g. CBC" />
              </div>
              <div className="field-full">
                <label>Result Summary</label>
                <input value={labForm.result} onChange={(e) => setLabForm({ ...labForm, result: e.target.value })} placeholder="Leave blank to mark as pending" />
              </div>
              <div className="field-full">
                <label>Report File URL</label>
                <input value={labForm.file_url} onChange={(e) => setLabForm({ ...labForm, file_url: e.target.value })} placeholder="uploads/report.pdf" />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Uploading...' : 'Upload Report'}</button>
            </div>
          </form>
        </div>
      )}

      {showForm && type === 'radiology' && (
        <div className="card">
          <div className="card-header"><h3>New Radiology Report</h3></div>
          <form onSubmit={submitRadiology}>
            <div className="field-grid">
              <div>
                <label>Patient</label>
                <select value={radForm.patient_id} onChange={(e) => setRadForm({ ...radForm, patient_id: e.target.value })}>
                  <option value="">Select patient</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label>Scan Type</label>
                <input value={radForm.scan_type} onChange={(e) => setRadForm({ ...radForm, scan_type: e.target.value })} placeholder="e.g. Chest X-Ray" />
              </div>
              <div className="field-full">
                <label>Findings</label>
                <input value={radForm.findings} onChange={(e) => setRadForm({ ...radForm, findings: e.target.value })} placeholder="Leave blank to mark as pending" />
              </div>
              <div className="field-full">
                <label>Scan File URL</label>
                <input value={radForm.file_url} onChange={(e) => setRadForm({ ...radForm, file_url: e.target.value })} placeholder="uploads/scan.pdf" />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Uploading...' : 'Upload Report'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="card-header"><h3>{type === 'lab' ? 'Laboratory' : 'Radiology'} Reports</h3></div>
        {loading ? (
          <p className="state-text">Loading reports...</p>
        ) : reports.length === 0 ? (
          <p className="state-text">No reports found.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>{type === 'lab' ? 'Test' : 'Scan Type'}</th>
                <th>Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.id}>
                  <td>{r.patient_name}</td>
                  <td>{type === 'lab' ? r.test_name : r.scan_type}</td>
                  <td className="table-numeric">{r.date}</td>
                  <td><span className={`badge ${r.status === 'completed' ? 'badge-completed' : 'badge-pending'}`}>{r.status}</span></td>
                  <td>
                    {r.status === 'pending' && (
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => (type === 'lab' ? markLabReady(r.id) : markRadReady(r.id))}
                      >
                        Mark Ready &amp; Notify
                      </button>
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

export default LabRadiologyTab;