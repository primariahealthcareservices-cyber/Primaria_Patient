import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import DashboardHome from './components/DashboardHome';
import PatientRegistrationTab from './components/PatientRegistrationTab';
import PatientsTab from './components/PatientsTab';
import AppointmentsTab from './components/AppointmentsTab';
import DoctorScheduleTab from './components/DoctorScheduleTab';
import BillingTab from './components/BillingTab';
import LabRadiologyTab from './components/LabRadiologyTab';
import AdmissionsTab from './components/AdmissionsTab';
import CommunicationTab from './components/CommunicationTab';
import NotificationsTab from './components/NotificationsTab';
import ProfileTab from './components/ProfileTab';
import PlaceholderTab from './components/PlaceholderTab';
import './StaffDashboard.css';

const TAB_GROUPS = [
  {
    label: 'Overview',
    tabs: [
      { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
    ],
  },
  {
    label: 'Front Desk',
    tabs: [
      { key: 'registration', label: 'Patient Registration', icon: '📝' },
      { key: 'patients', label: 'Patients', icon: '🧑‍🤝‍🧑' },
      { key: 'appointments', label: 'Appointments', icon: '📅' },
      { key: 'doctor-schedule', label: 'Doctor Schedule', icon: '🩺' },
    ],
  },
  {
    label: 'Billing & Reports',
    tabs: [
      { key: 'billing', label: 'Billing & Invoices', icon: '💳' },
      { key: 'lab-radiology', label: 'Lab & Radiology Reports', icon: '🧪' },
    ],
  },
  {
    label: 'Care Coordination',
    tabs: [
      { key: 'admissions', label: 'Admissions & Discharge', icon: '🛏️' },
      { key: 'communication', label: 'Patient Communication', icon: '💬' },
      { key: 'consent', label: 'Consent Forms', icon: '✍️' },
      { key: 'homecare', label: 'Home Care & Equipment', icon: '🚑' },
      { key: 'camp', label: 'Camp Management', icon: '⛺' },
    ],
  },
  {
    label: 'Account',
    tabs: [
      { key: 'notifications', label: 'Notifications', icon: '🔔' },
      { key: 'reports', label: 'Reports', icon: '📊' },
      { key: 'profile', label: 'My Profile', icon: '🧑‍💼' },
      { key: 'settings', label: 'Settings', icon: '⚙️' },
    ],
  },
];

const PLACEHOLDER_COPY = {
  consent: {
    title: 'Consent Forms',
    body: 'Digital patient, surgery, and procedure consent capture — including e-signatures and PDF export — is coming to this tab soon.',
  },
  homecare: {
    title: 'Home Care & Equipment Requests',
    body: 'Track home nurse visit requests and equipment loans (wheelchairs, oxygen cylinders, walkers, BP machines) from this tab soon.',
  },
  camp: {
    title: 'Camp Management',
    body: 'Plan health camps and track camp budgets from this tab soon.',
  },
  reports: {
    title: 'Reports',
    body: 'Daily registrations, revenue, admissions, and doctor-wise patient reports will be available here soon.',
  },
  settings: {
    title: 'Settings',
    body: 'Front-desk preferences and notification settings will live here soon.',
  },
};

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || 'S';

const StaffDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardHome onNavigate={setActiveTab} />;
      case 'registration': return <PatientRegistrationTab onNavigate={setActiveTab} />;
      case 'patients': return <PatientsTab onNavigate={setActiveTab} />;
      case 'appointments': return <AppointmentsTab />;
      case 'doctor-schedule': return <DoctorScheduleTab />;
      case 'billing': return <BillingTab />;
      case 'lab-radiology': return <LabRadiologyTab />;
      case 'admissions': return <AdmissionsTab />;
      case 'communication': return <CommunicationTab />;
      case 'notifications': return <NotificationsTab />;
      case 'profile': return <ProfileTab />;
      case 'consent':
      case 'homecare':
      case 'camp':
      case 'reports':
      case 'settings':
        return <PlaceholderTab {...PLACEHOLDER_COPY[activeTab]} />;
      default: return null;
    }
  };

  const displayName = user?.full_name || user?.email || 'Receptionist';

  const handleTabSelect = (key) => {
    setActiveTab(key);
    setSidebarOpen(false);
  };

  return (
    <div className="staff-dashboard">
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

          <img src="/primaria.png" alt="Primaria Logo" className="dashboard-logo" />

          <div className="dashboard-header-text">
            <h1>Receptionist Dashboard</h1>
            <p>Reception, scheduling &amp; patient operations</p>
          </div>
        </div>

        <div className="dashboard-header-actions">
          <div className="header-user-chip">
            <span className="header-user-avatar">{initials(displayName)}</span>
            <span>{displayName}</span>
          </div>
          <button className="btn btn-outline btn-sm" onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="dashboard-body">
        {sidebarOpen && (
          <div className="sidebar-scrim" onClick={() => setSidebarOpen(false)} />
        )}

        <nav className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
          {TAB_GROUPS.map((group) => (
            <div key={group.label}>
              <span className="sidebar-eyebrow">{group.label}</span>
              {group.tabs.map((tab) => (
                <button
                  key={tab.key}
                  className={`sidebar-link ${activeTab === tab.key ? 'active' : ''}`}
                  onClick={() => handleTabSelect(tab.key)}
                >
                  <span className="sidebar-link-icon">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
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

export default StaffDashboard;