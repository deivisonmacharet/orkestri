import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { companiesAPI } from '../services/api';
import '../styles/Dashboard.css';

const PlatformAdmin = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role !== 'platform_admin') {
      navigate('/dashboard');
      return;
    }
    fetchCompanies();
  }, [user, navigate]);

  const fetchCompanies = async () => {
    try {
      const response = await companiesAPI.getAll();
      setCompanies(response.data);
    } catch (err) {
      setError('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await companiesAPI.create(formData);
      setShowForm(false);
      setFormData({ name: '', email: '', phone: '' });
      fetchCompanies();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create company');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <h2>Orkestri - Platform Admin</h2>
        </div>
        <div className="nav-user">
          <span>{user?.email}</span>
          <button onClick={handleLogout} className="btn-secondary">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            <button onClick={() => navigate('/platform-admin')} className="nav-item active">
              Companies
            </button>
            <button onClick={() => navigate('/platform-admin/users')} className="nav-item">
              All Users
            </button>
          </nav>
        </aside>

        <main className="main-content">
          <div className="page-header">
            <h1>Companies Management</h1>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary">
              {showForm ? 'Cancel' : 'Add Company'}
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}

          {showForm && (
            <form onSubmit={handleSubmit} className="form-card">
              <div className="form-group">
                <label>Company Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-primary">Create Company</button>
            </form>
          )}

          <div className="table-container">
            {loading ? (
              <p>Loading...</p>
            ) : companies.length === 0 ? (
              <p className="empty-state">No companies yet. Create the first one!</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.map((company) => (
                    <tr key={company.id}>
                      <td>{company.id}</td>
                      <td>{company.name}</td>
                      <td>{company.email}</td>
                      <td>{company.phone || '-'}</td>
                      <td>
                        <span className={`status-badge ${company.status}`}>
                          {company.status}
                        </span>
                      </td>
                      <td>{new Date(company.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default PlatformAdmin;
