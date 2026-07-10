// frontend/src/pages/nutritionist/components/ReportsTab.jsx
import { useState, useEffect, useMemo } from 'react';
import { getPatients } from '../../../services/nutritionistService';
import './ReportsTab.css';

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || '?';

const ReportsTab = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    getPatients().then(setPatients);
  }, []);

  const visiblePatients = useMemo(() => {
    return patients.filter((p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) || p.phone?.includes(search)
    );
  }, [patients, search]);

  const generateReport = (patient) => {
    setSelected(patient);
    alert(`Generating comprehensive diet & progress report for ${patient.name}...`);
    // In future: Call API to generate PDF report
  };

  return (
    <div className="reports-tab">
      <div className="reports-tab-heading">
        <h2>Analytics &amp; Diet Reports</h2>
        <p>Monitor progress and generate professional reports for any patient.</p>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or mobile number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <p className="results-count">{visiblePatients.length} of {patients.length} patients</p>

      <div className="patient-grid">
        {visiblePatients.map(p => (
          <div key={p.id} className="report-card">
            <div className="report-card-info">
              <div className="patient-card-avatar">{initials(p.name)}</div>
              <div>
                <strong>{p.name}</strong>
                <p className="report-card-bmi">BMI: <span className="highlight">24.5</span></p>
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => generateReport(p)}
            >
              Generate Diet Report
            </button>
          </div>
        ))}
      </div>

      {selected && (
        <div className="report-preview card">
          <h3>Diet &amp; Progress Report Preview — {selected.name}</h3>
          <div className="report-preview-checklist">
            <p><span className="report-preview-check">✓</span> Customized meal plan ready</p>
            <p><span className="report-preview-check">✓</span> BMI &amp; weight tracking chart</p>
            <p><span className="report-preview-check">✓</span> Nutrition intake analysis</p>
          </div>
          <button className="btn btn-accent">Download PDF Report</button>
        </div>
      )}
    </div>
  );
};

export default ReportsTab;