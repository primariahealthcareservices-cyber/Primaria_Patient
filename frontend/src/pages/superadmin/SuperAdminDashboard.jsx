import React, { useState } from 'react';
import {
  Users, Stethoscope, UserCog, CalendarDays,
  Menu, LogOut, LayoutDashboard
} from 'lucide-react';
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

const SuperAdminDashboard = () => {
  const [stats] = useState({
    totalPatients: 12847,
    totalDoctors: 248,
    totalStaff: 1392,
    todayAppointments: 184,
    completedAppointments: 1284,
    pendingAppointments: 184,
    totalRevenue: 5342000,
    pendingPayments: 284000,
    activeUsers: 892,
  });

  // Appointment Trend Data
  const appointmentTrendData = {
    labels: ['Jul 1', 'Jul 3', 'Jul 5', 'Jul 7', 'Jul 9'],
    datasets: [
      {
        label: 'Appointments',
        data: [142, 168, 155, 189, 184],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Status Doughnut
  const statusData = {
    labels: ['Completed', 'Pending', 'Cancelled'],
    datasets: [{
      data: [1284, 184, 42],
      backgroundColor: ['#10b981', '#eab308', '#ef4444'],
      borderWidth: 0,
    }],
  };

  // Revenue Bar
  const revenueData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [{
      label: 'Revenue (₹)',
      data: [1240000, 1380000, 1190000, 1520000],
      backgroundColor: '#10b981',
      borderRadius: 8,
    }],
  };

  const refreshDashboard = () => {
    alert('Dashboard refreshed with live data!');
    // Add your API call here later
  };

  return (
    <div className="dashboard-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">+</div>
          <div>
            <div className="sidebar-logo-text">Primaria</div>
            <div className="sidebar-logo-sub">Health Care</div>
          </div>
        </div>

        <div className="sidebar-menu-heading">MENU</div>
        <nav>
          <a href="#" className="sidebar-menu-item sidebar-menu-item-active">
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </a>
        </nav>
      </aside>

      {/* Main area */}
      <div className="main-area">
        {/* Topbar */}
        <header className="topbar">
          <button className="topbar-menu-btn">
            <Menu className="w-5 h-5" />
          </button>

          <div className="topbar-user">
            <div className="topbar-user-avatar">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <div className="topbar-user-name">primariahealthcare</div>
              <div className="topbar-user-role">Super Admin</div>
            </div>
            <button className="topbar-logout">
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>

        {/* ===== Everything below this line is your original dashboard content, unchanged ===== */}
        <div className="min-h-screen bg-slate-50 text-slate-800 p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-10">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">Super Admin Dashboard</h1>
              <p className="text-slate-500 mt-1">Healthcare Ecosystem Overview • Real-time Insights</p>
            </div>
            {/* <button
              onClick={refreshDashboard}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl transition-all"
            >
              <span>Refresh Data</span>
            </button> */}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 hover:scale-105 transition-transform border border-slate-200 shadow-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500">Total Patients</p>
                  <p className="text-4xl font-bold mt-3 text-slate-900">{stats.totalPatients.toLocaleString()}</p>
                </div>
                <Users className="w-10 h-10 text-emerald-500" />
              </div>
              <p className="text-emerald-600 text-sm mt-4">↑ 8.2% from last month</p>
            </div>

            <div className="bg-white rounded-2xl p-6 hover:scale-105 transition-transform border border-slate-200 shadow-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500">Total Doctors</p>
                  <p className="text-4xl font-bold mt-3 text-slate-900">{stats.totalDoctors}</p>
                </div>
                <Stethoscope className="w-10 h-10 text-blue-500" />
              </div>
              <p className="text-emerald-600 text-sm mt-4">+3 this week</p>
            </div>

            <div className="bg-white rounded-2xl p-6 hover:scale-105 transition-transform border border-slate-200 shadow-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500">Total Staff</p>
                  <p className="text-4xl font-bold mt-3 text-slate-900">{stats.totalStaff}</p>
                </div>
                <UserCog className="w-10 h-10 text-purple-500" />
              </div>
              <p className="text-emerald-600 text-sm mt-4">98.4% active</p>
            </div>

            <div className="bg-white rounded-2xl p-6 hover:scale-105 transition-transform border border-slate-200 shadow-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500">Today's Appointments</p>
                  <p className="text-4xl font-bold mt-3 text-slate-900">{stats.todayAppointments}</p>
                </div>
                <CalendarDays className="w-10 h-10 text-amber-500" />
              </div>
              <p className="text-emerald-600 text-sm mt-4">↑ 12 from yesterday</p>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Appointment Trend */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-card">
              <h3 className="text-lg font-semibold mb-4 text-slate-900">Appointment Trends (Last 7 Days)</h3>
              <div className="chart-container-lg">
                <Line data={appointmentTrendData} options={{ responsive: true, maintainAspectRatio: false }} />
              </div>
            </div>

            {/* Status Breakdown */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card">
              <h3 className="text-lg font-semibold mb-4 text-slate-900">Appointment Status</h3>
              <div className="chart-container-sm">
                <Doughnut
                  data={statusData}
                  options={{ responsive: true, maintainAspectRatio: false, cutout: '70%' }}
                />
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
                  <span className="font-bold text-emerald-600">{stats.completedAppointments}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Pending Payments</span>
                  <span className="font-bold text-amber-600">₹{(stats.pendingPayments / 1000).toFixed(1)}K</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Active Users Now</span>
                  <span className="font-bold text-sky-600">{stats.activeUsers}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* ===== End of original dashboard content ===== */}
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
