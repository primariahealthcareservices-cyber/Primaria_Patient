import React, { useState, useEffect, useCallback } from 'react';
import {
  Users, Stethoscope, UserCog, CalendarDays,
} from 'lucide-react';
import { useAuth } from "../../context/AuthContext";
import './SuperAdminDashboard.css';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const STATUS_COLORS = {
  completed: '#10b981',
  scheduled: '#eab308',
  pending: '#eab308',
  cancelled: '#ef4444',
};
const getStatusColor = (status) => STATUS_COLORS[(status || '').toLowerCase()] || '#94a3b8';

const initials = (name) => {
  if (!name) return 'SA';
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
};

// Sidebar nav structure — matches the Staff dashboard pattern.
// Add more groups/tabs here later; just add a matching case in renderTab().
const TAB_GROUPS = [
  {
    label: 'Overview',
    tabs: [
      { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
    ],
  },
];

const SuperAdminDashboard = () => {
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const displayName = user?.full_name || user?.email || 'Super Admin';

  const [stats, setStats] = useState(null);
  const [appointmentTrend, setAppointmentTrend] = useState({ labels: [], data: [] });
  const [statusBreakdown, setStatusBreakdown] = useState({ labels: [], data: [] });
  const [revenue, setRevenue] = useState({ labels: [], data: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const [overviewRes, trendRes, statusRes, revenueRes] = await Promise.all([
        fetch(`${API_BASE}/api/admin/dashboard-overview`, { headers }),
        fetch(`${API_BASE}/api/admin/appointment-trend?days=7`, { headers }),
        fetch(`${API_BASE}/api/admin/appointment-status`, { headers }),
        fetch(`${API_BASE}/api/admin/revenue-overview?weeks=4`, { headers }),
      ]);

      if (!overviewRes.ok || !trendRes.ok || !statusRes.ok || !revenueRes.ok) {
        if ([overviewRes, trendRes, statusRes, revenueRes].some(r => r.status === 401)) {
          throw new Error('Session expired — please log in again');
        }
        throw new Error('One or more dashboard requests failed');
      }

      const [overview, trend, status, rev] = await Promise.all([
        overviewRes.json(),
        trendRes.json(),
        statusRes.json(),
        revenueRes.json(),
      ]);

      setStats(overview);
      setAppointmentTrend(trend);
      setStatusBreakdown(status);
      setRevenue(rev);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const appointmentTrendData = {
    labels: appointmentTrend.labels,
    datasets: [{
      label: 'Appointments',
      data: appointmentTrend.data,
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      tension: 0.4,
      fill: true,
    }],
  };

  const statusData = {
    labels: statusBreakdown.labels,
    datasets: [{
      data: statusBreakdown.data,
      backgroundColor: statusBreakdown.labels.map(getStatusColor),
      borderWidth: 0,
    }],
  };

  const revenueData = {
    labels: revenue.labels,
    datasets: [{
      label: 'Revenue (₹)',
      data: revenue.data,
      backgroundColor: '#10b981',
      borderRadius: 8,
    }],
  };

  // The original stats/chart overview, now rendered as the "dashboard" tab's content.
  const renderDashboardHome = () => (
    <div className="p-8">
      <div className="flex justify-between items-center mb-10">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-slate-900">Super Admin Dashboard</h1>
          <p className="text-slate-500 mt-1">Healthcare Ecosystem Overview • Real-time Insights</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
          {error} — <button className="underline" onClick={loadDashboard}>retry</button>
        </div>
      )}

      {loading && !stats ? (
        <div className="text-slate-500 py-20 text-center">Loading dashboard…</div>
      ) : stats && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 hover:scale-105 transition-transform border border-slate-200 shadow-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500">Total Patients</p>
                  <p className="text-4xl font-bold mt-3 text-slate-900">{stats.total_patients.toLocaleString()}</p>
                </div>
                <Users className="w-10 h-10 text-emerald-500" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 hover:scale-105 transition-transform border border-slate-200 shadow-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500">Total Doctors</p>
                  <p className="text-4xl font-bold mt-3 text-slate-900">{stats.total_doctors}</p>
                </div>
                <Stethoscope className="w-10 h-10 text-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 hover:scale-105 transition-transform border border-slate-200 shadow-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500">Total Staff</p>
                  <p className="text-4xl font-bold mt-3 text-slate-900">{stats.total_staff}</p>
                </div>
                <UserCog className="w-10 h-10 text-purple-500" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 hover:scale-105 transition-transform border border-slate-200 shadow-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500">Today's Appointments</p>
                  <p className="text-4xl font-bold mt-3 text-slate-900">{stats.today_appointments}</p>
                </div>
                <CalendarDays className="w-10 h-10 text-amber-500" />
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-card">
              <h3 className="text-lg font-semibold mb-4 text-slate-900">Appointment Trends (Last 7 Days)</h3>
              <div className="chart-container-lg">
                <Line data={appointmentTrendData} options={{ responsive: true, maintainAspectRatio: false }} />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card">
              <h3 className="text-lg font-semibold mb-4 text-slate-900">Appointment Status</h3>
              <div className="chart-container-sm">
                <Doughnut data={statusData} options={{ responsive: true, maintainAspectRatio: false, cutout: '70%' }} />
              </div>
            </div>
          </div>

          {/* Revenue & Quick Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-card">
              <h3 className="text-lg font-semibold mb-4 text-slate-900">Revenue Overview</h3>
              <div className="chart-container">
                <Bar data={revenueData} options={{ responsive: true, maintainAspectRatio: false }} />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card">
              <h3 className="text-lg font-semibold mb-4 text-slate-900">Quick Insights</h3>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Completed Appointments</span>
                  <span className="font-bold text-emerald-600">{stats.completed_appointments}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Pending Payments</span>
                  <span className="font-bold text-amber-600">₹{(stats.pending_payments / 1000).toFixed(1)}K</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Total Registered Users</span>
                  <span className="font-bold text-sky-600">{stats.total_users}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboardHome();
      default: return null;
    }
  };

  return (
    <div className="staff-dashboard">
      <header className="dashboard-header">
        {/* <div className="dashboard-header-brand"> */}
          <div className="dashboard-header-mark">
  <img src="/primaria.png" alt="Primaria Logo" className="dashboard-header-logo" />
</div>
          <div>
            <h1>Super Admin Portal</h1>
            <p>Healthcare ecosystem overview &amp; operations</p>
          </div>
        {/* </div> */}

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
          {TAB_GROUPS.map((group) => (
            <div key={group.label}>
              <span className="sidebar-eyebrow">{group.label}</span>
              {group.tabs.map((tab) => (
                <button
                  key={tab.key}
                  className={`sidebar-link ${activeTab === tab.key ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  <span className="sidebar-link-icon">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <main className="dashboard-content">
          {renderTab()}
        </main>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;