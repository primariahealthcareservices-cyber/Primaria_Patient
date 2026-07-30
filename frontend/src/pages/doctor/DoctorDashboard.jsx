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
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  const handleTabSelect = (key) => {
    setActiveTab(key);
    setSidebarOpen(false);
  };

  return (
    <div className="doctor-dashboard">
      <header className="dashboard-header">
        <div className="dashboard-header-brand">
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

          <div className="dashboard-header-mark">
            <img src="/primaria.png" alt="Primaria Logo" className="dashboard-logo" />
          </div>

          <div className="dashboard-header-text">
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
        {sidebarOpen && (
          <div className="sidebar-scrim" onClick={() => setSidebarOpen(false)} />
        )}

        <nav className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <span className="sidebar-eyebrow">Menu</span>
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`sidebar-link ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => handleTabSelect(tab.key)}
            >
              <span className="sidebar-link-icon">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        <main className="dashboard-content">
          <div className="dashboard-content-inner">
            {renderTab()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DoctorDashboard;