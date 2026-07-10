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

  return (
    <div className="nutritionist-dashboard">
      <header className="dashboard-header">
        <div className="dashboard-header-brand">
          <div className="dashboard-header-mark">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 21C7 21 3 17.5 3 12.5C3 8 6 4 12 3C11 8 13 9 15 10.5C17 12 18 14 16.5 17C15.3 19.3 13 21 12 21Z" fill="#F2994A"/>
              <path d="M12 21C12 18 12 14 15 10.5" stroke="#12362E" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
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

export default NutritionistDashboard;