import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <h2>Orkestri</h2>
        </div>
        <div className="nav-user">
          <span>{user?.email}</span>
          <button onClick={handleLogout} className="btn-secondary">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            <button onClick={() => navigate('/dashboard')} className="nav-item active">
              Dashboard
            </button>
            <button onClick={() => navigate('/clients')} className="nav-item">
              Clients
            </button>
            <button onClick={() => navigate('/work-orders')} className="nav-item">
              Work Orders
            </button>
            <button onClick={() => navigate('/budgets')} className="nav-item">
              Budgets
            </button>
            <button onClick={() => navigate('/payments')} className="nav-item">
              Payments
            </button>
          </nav>
        </aside>

        <main className="main-content">
          <div className="page-header">
            <h1>Dashboard</h1>
            <p>Welcome to your workspace</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Clients</h3>
              <p className="stat-value">0</p>
            </div>
            <div className="stat-card">
              <h3>Active Work Orders</h3>
              <p className="stat-value">0</p>
            </div>
            <div className="stat-card">
              <h3>Pending Budgets</h3>
              <p className="stat-value">0</p>
            </div>
            <div className="stat-card">
              <h3>Revenue (Month)</h3>
              <p className="stat-value">$0</p>
            </div>
          </div>

          <div className="recent-activity">
            <h2>Recent Activity</h2>
            <p className="empty-state">No recent activity</p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
