import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import OverviewTab from './components/OverviewTab';
import AppointmentsTab from './components/AppointmentsTab';
import PatientLookupTab from './components/PatientLookupTab';
import NotificationsTab from './components/NotificationsTab';
import ProfileTab from './components/ProfileTab';
import './DoctorDashboard.css';

const TABS = [
  { key: 'overview', label: 'Overview', icon: '🏠' },
  { key: 'appointments', label: 'Appointments', icon: '📅' },
  { key: 'patient', label: 'Patient Lookup', icon: '🩺' },
  { key: 'notifications', label: 'Notifications', icon: '🔔' },
  { key: 'profile', label: 'My Profile', icon: '🧑‍⚕️' },
];

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || 'D';

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const renderTab = () => {
    switch (activeTab) {
      case 'overview': return <OverviewTab onNavigate={setActiveTab} />;
      case 'appointments': return <AppointmentsTab />;
      case 'patient': return <PatientLookupTab />;
      case 'notifications': return <NotificationsTab />;
      case 'profile': return <ProfileTab />;
      default: return null;
    }
  };

  const displayName = user?.full_name || user?.email || 'Doctor';

  return (
    <div className="doctor-dashboard">
      <header className="dashboard-header">
        <div className="dashboard-header-brand">
          <div className="dashboard-header-mark">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 3v4a3 3 0 006 0V3" stroke="#F1F4FA" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M9 7v3a5 5 0 0010 0V7" stroke="#F1F4FA" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="19" cy="16.5" r="2.5" fill="#D94F4F" />
            </svg>
          </div>
          <div>
            <h1>Doctor Portal</h1>
            <p>Consultations, patients &amp; clinical records</p>
          </div>
        </div>

        <div className="dashboard-header-actions">
          <div className="header-user-chip">
            <span className="header-user-avatar">{initials(displayName)}</span>
            <span>Dr. {displayName}</span>
          </div>
          <button className="btn btn-outline btn-sm" onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="dashboard-body">
        <nav className="dashboard-sidebar">
          <span className="sidebar-eyebrow">Menu</span>
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`sidebar-link ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <span className="sidebar-link-icon">{tab.icon}</span>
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