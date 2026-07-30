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
  { key: 'dashboard', label: 'Dashboard', icon: '⌂' },
  { key: 'profile', label: 'Profile', icon: '◐' },
  { key: 'appointments', label: 'Appointments', icon: '▤' },
  { key: 'prescriptions', label: 'Prescriptions', icon: '✚' },
  { key: 'lab', label: 'Lab Reports', icon: '⚗' },
  { key: 'radiology', label: 'Radiology', icon: '◍' },
  { key: 'diet', label: 'Diet Plan', icon: '❖' },
  { key: 'vitals', label: 'Health Monitoring', icon: '♡' },
  { key: 'billing', label: 'Billing & Insurance', icon: '⎙' },
  { key: 'notifications', label: 'Notifications', icon: '◔' },
];

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  const activeLabel = TABS.find((t) => t.key === activeTab)?.label || '';

  const handleTabSelect = (key) => {
    setActiveTab(key);
    setSidebarOpen(false);
  };

  return (
    <div className="patient-dashboard">
      <header className="dashboard-header">
        <div className="dashboard-header-left">
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle navigation"
            aria-expanded={sidebarOpen}
          >
            <span />
            <span />
            <span />
          </button>
          <div className="dashboard-brand">
            <img src="/primaria.png" alt="Primaria" className="dashboard-logo" />
            <div className="dashboard-brand-text">
              <h1 className="dashboard-title">Primaria</h1>
              <p className="dashboard-subtitle">Patient Portal</p>
            </div>
          </div>
        </div>

        <div className="dashboard-header-right">
          <div className="dashboard-user">
            <span className="dashboard-user-avatar">
              {(user?.full_name || user?.email || '?').charAt(0).toUpperCase()}
            </span>
            <div className="dashboard-user-text">
              <span className="dashboard-user-name">{user?.full_name || user?.email}</span>
              <span className="dashboard-user-role">Patient</span>
            </div>
          </div>
          <button className="btn btn-outline" onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="dashboard-body">
        {sidebarOpen && (
          <div className="sidebar-scrim" onClick={() => setSidebarOpen(false)} />
        )}

        <nav className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`sidebar-link ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => handleTabSelect(tab.key)}
            >
              <span className="sidebar-link-icon" aria-hidden="true">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        <main className="dashboard-content">
          <div className="dashboard-content-inner">
            <div className="dashboard-content-header">
              <h2 className="dashboard-content-title">{activeLabel}</h2>
            </div>
            {renderTab()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default PatientDashboard;