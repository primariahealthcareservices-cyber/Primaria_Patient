import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import OverviewTab from './components/OverviewTab';
import UsersTab from './components/UsersTab';
import AppointmentsTab from './components/AppointmentsTab';
import InvoicesTab from './components/InvoicesTab';
import '../../styles/dashboard.css';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'users', label: 'Users' },
  { key: 'appointments', label: 'Appointments' },
  { key: 'invoices', label: 'Invoices' },
];

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const renderTab = () => {
    switch (activeTab) {
      case 'overview': return <OverviewTab />;
      case 'users': return <UsersTab />;
      case 'appointments': return <AppointmentsTab />;
      case 'invoices': return <InvoicesTab />;
      default: return null;
    }
  };

  return (
    <div className="dashboard admin-theme">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Admin Portal</h1>
          <p className="dashboard-subtitle">Welcome, {user?.full_name || user?.email}</p>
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

export default AdminDashboard;