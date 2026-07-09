import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import DashboardHome from './components/DashboardHome';
import ProfileTab from './components/ProfileTab';
import AppointmentsTab from './components/AppointmentsTab';
import PrescriptionsTab from './components/PrescriptionsTab';
import LabReportsTab from './components/LabReportsTab';
import RadiologyTab from './components/RadiologyTab';
import DietPlanTab from './components/DietPlanTab';
import VitalsTab from './components/VitalsTab';
import BillingTab from './components/BillingTab';
import NotificationsTab from './components/NotificationsTab';
import './PatientDashboard.css';

const TABS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'profile', label: 'Profile' },
  { key: 'appointments', label: 'Appointments' },
  { key: 'prescriptions', label: 'Prescriptions' },
  { key: 'lab', label: 'Lab Reports' },
  { key: 'radiology', label: 'Radiology' },
  { key: 'diet', label: 'Diet Plan' },
  { key: 'vitals', label: 'Health Monitoring' },
  { key: 'billing', label: 'Billing & Insurance' },
  { key: 'notifications', label: 'Notifications' },
];

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardHome onNavigate={setActiveTab} />;
      case 'profile': return <ProfileTab />;
      case 'appointments': return <AppointmentsTab />;
      case 'prescriptions': return <PrescriptionsTab />;
      case 'lab': return <LabReportsTab />;
      case 'radiology': return <RadiologyTab />;
      case 'diet': return <DietPlanTab />;
      case 'vitals': return <VitalsTab />;
      case 'billing': return <BillingTab />;
      case 'notifications': return <NotificationsTab />;
      default: return null;
    }
  };

  return (
    <div className="dashboard patient-theme">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Patient Portal</h1>
          <p className="dashboard-subtitle">Welcome back, {user?.full_name || user?.email}</p>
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

export default PatientDashboard;