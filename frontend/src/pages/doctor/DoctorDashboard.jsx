import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import OverviewTab from './components/OverviewTab';
import AppointmentsTab from './components/AppointmentsTab';
import PatientLookupTab from './components/PatientLookupTab';
import NotificationsTab from './components/NotificationsTab';
import '../../styles/dashboard.css';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'appointments', label: 'Appointments' },
  { key: 'patient', label: 'Patient Lookup' },
  { key: 'notifications', label: 'Notifications' },
];

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const renderTab = () => {
    switch (activeTab) {
      case 'overview': return <OverviewTab />;
      case 'appointments': return <AppointmentsTab />;
      case 'patient': return <PatientLookupTab />;
      case 'notifications': return <NotificationsTab />;
      default: return null;
    }
  };

  return (
    <div className="dashboard doctor-theme">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Doctor Portal</h1>
          <p className="dashboard-subtitle">Welcome, Dr. {user?.full_name || user?.email}</p>
        </div>
        <button className="btn btn-outline" onClick={logout}>Logout</button>
      </header>

      <div className="dashboard-body">
        <nav className="dashboard-sidebar">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`sidebar-link ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <main className="dashboard-content">
          {renderTab()}
        </main>
      </div>
    </div>
  );
};

export default DoctorDashboard;