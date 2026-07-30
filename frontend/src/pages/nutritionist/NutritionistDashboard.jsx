import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import DashboardHome from './components/DashboardHome';
import PatientsTab from './components/PatientsTab';
import HistoryTab from './components/HistoryTab';
import ReportsTab from './components/ReportsTab';
import NotificationsTab from './components/NotificationsTab';
import ProfileTab from './components/ProfileTab';
import './NutritionistDashboard.css';

const TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { key: 'patients', label: 'Patients & Diet Plans', icon: '🥗' },
  { key: 'history', label: 'Medical History', icon: '📖' },
  { key: 'reports', label: 'Analytics & Reports', icon: '📊' },
  { key: 'notifications', label: 'Notifications', icon: '🔔' },
  { key: 'profile', label: 'My Profile', icon: '🧑‍⚕️' },
];

const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('') || 'N';

const NutritionistDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardHome onNavigate={setActiveTab} />;
      case 'patients': return <PatientsTab />;
      case 'history': return <HistoryTab />;
      case 'reports': return <ReportsTab />;
      case 'notifications': return <NotificationsTab />;
      case 'profile': return <ProfileTab />;
      default: return null;
    }
  };

  const displayName = user?.full_name || user?.email || 'Nutritionist';
  const activeLabel = TABS.find((t) => t.key === activeTab)?.label || '';

  const handleTabSelect = (key) => {
    setActiveTab(key);
    setSidebarOpen(false);
  };

  return (
    <div className="nutritionist-dashboard">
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

          <img src="/primaria.png" alt="Primaria" className="dashboard-header-logo" />

          <div className="dashboard-header-text">
            <h1>Nutritionist Portal</h1>
            <p>Patient nutrition &amp; care management</p>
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

export default NutritionistDashboard;