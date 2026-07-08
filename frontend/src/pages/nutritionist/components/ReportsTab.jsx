// frontend/src/pages/nutritionist/components/ReportsTab.jsx
import { useState, useEffect } from 'react';
import { getPatients } from '../../../services/nutritionistService';

const ReportsTab = () => {
  const [patients, setPatients] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    getPatients().then(setPatients);
  }, []);

  const generateReport = (patient) => {
    setSelected(patient);
    alert(`Generating comprehensive diet & progress report for ${patient.name}...`);
    // In future: Call API to generate PDF report
  };

  return (
    <div className="reports-tab">
      <h2>Analytics & Diet Reports</h2>
      <p className="subtitle">Monitor progress and generate professional reports</p>

      <div className="patient-grid">
        {patients.map(p => (
          <div key={p.id} className="report-card">
            <div>
              <strong>{p.name}</strong>
              <p>BMI: <span className="highlight">24.5</span></p>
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
          <h3>Diet & Progress Report Preview — {selected.name}</h3>
          <p>✅ Customized meal plan ready</p>
          <p>✅ BMI & Weight tracking chart</p>
          <p>✅ Nutrition intake analysis</p>
          <button className="btn">Download PDF Report</button>
        </div>
      )}
    </div>
  );
};

export default ReportsTab;