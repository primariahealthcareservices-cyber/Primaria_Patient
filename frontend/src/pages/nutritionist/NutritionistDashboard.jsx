import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import PatientsTab from './components/PatientsTab';
import HistoryTab from './components/HistoryTab';
import ReportsTab from './components/ReportsTab';
import NotificationsTab from './components/NotificationsTab';
import './NutritionistDashboard.css';

const TABS = [
  { key: 'patients', label: 'Patients & Diet Plans' },
  { key: 'history', label: 'Medical History' },
  { key: 'reports', label: 'Analytics & Reports' },
  { key: 'notifications', label: 'Notifications' },
];

const NutritionistDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('patients');

  const renderTab = () => {
    switch (activeTab) {
      case 'patients': return <PatientsTab />;
      case 'history': return <HistoryTab />;
      case 'reports': return <ReportsTab />;
      case 'notifications': return <NotificationsTab />;
      default: return null;
    }
  };

  return (
    <div className="nutritionist-dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Nutritionist Portal</h1>
          <p>Welcome, {user?.full_name || user?.email}</p>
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

export default NutritionistDashboard;