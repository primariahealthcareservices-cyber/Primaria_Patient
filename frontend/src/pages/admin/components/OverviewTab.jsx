import { useEffect, useState } from 'react';
import { getOverview } from '../../../services/adminService';

const OverviewTab = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOverview().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading overview...</p>;
  if (!data) return <p className="state-text">Could not load overview.</p>;

  return (
    <div className="stat-grid">
      <div className="stat-box"><div className="stat-value">{data.total_patients}</div><div className="stat-label">Patients</div></div>
      <div className="stat-box"><div className="stat-value">{data.total_doctors}</div><div className="stat-label">Doctors</div></div>
      <div className="stat-box"><div className="stat-value">{data.total_appointments}</div><div className="stat-label">Appointments</div></div>
      <div className="stat-box"><div className="stat-value">{data.pending_appointments}</div><div className="stat-label">Pending Appts.</div></div>
      <div className="stat-box"><div className="stat-value">₹{data.total_revenue.toFixed(2)}</div><div className="stat-label">Revenue Collected</div></div>
      <div className="stat-box"><div className="stat-value">₹{data.pending_revenue.toFixed(2)}</div><div className="stat-label">Revenue Pending</div></div>
    </div>
  );
};

export default OverviewTab;