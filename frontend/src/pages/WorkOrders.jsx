import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { workOrdersAPI, clientsAPI } from '../services/api';
import '../styles/Dashboard.css';

const WorkOrders = () => {
  const [workOrders, setWorkOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    client_id: '',
    description: '',
    status: 'pending',
    total_value: ''
  });
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, clientsRes] = await Promise.all([
        workOrdersAPI.getAll(),
        clientsAPI.getAll()
      ]);
      setWorkOrders(ordersRes.data);
      setClients(clientsRes.data);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await workOrdersAPI.create({
        ...formData,
        client_id: parseInt(formData.client_id),
        total_value: formData.total_value ? parseFloat(formData.total_value) : null
      });
      setShowForm(false);
      setFormData({ client_id: '', description: '', status: 'pending', total_value: '' });
      fetchData();
    } catch (err) {
      setError('Failed to create work order');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: '#f59e0b',
      in_progress: '#3b82f6',
      completed: '#10b981',
      cancelled: '#ef4444'
    };
    return (
      <span style={{
        padding: '4px 12px',
        borderRadius: '12px',
        backgroundColor: colors[status] + '20',
        color: colors[status],
        fontSize: '0.875rem',
        fontWeight: '500'
      }}>
        {status.replace('_', ' ').toUpperCase()}
      </span>
    );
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
            <button onClick={() => navigate('/dashboard')} className="nav-item">
              Dashboard
            </button>
            <button onClick={() => navigate('/clients')} className="nav-item">
              Clients
            </button>
            <button onClick={() => navigate('/work-orders')} className="nav-item active">
              Work Orders
            </button>
          </nav>
        </aside>

        <main className="main-content">
          <div className="page-header">
            <h1>Work Orders</h1>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary">
              {showForm ? 'Cancel' : 'New Work Order'}
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}

          {showForm && (
            <form onSubmit={handleSubmit} className="form-card">
              <div className="form-group">
                <label>Client *</label>
                <select
                  value={formData.client_id}
                  onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                  required
                >
                  <option value="">Select a client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="4"
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="form-group">
                <label>Total Value</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.total_value}
                  onChange={(e) => setFormData({ ...formData, total_value: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <button type="submit" className="btn-primary">Create Work Order</button>
            </form>
          )}

          <div className="table-container">
            {loading ? (
              <p>Loading...</p>
            ) : workOrders.length === 0 ? (
              <p className="empty-state">No work orders yet. Create your first one!</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Client</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Value</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {workOrders.map((order) => {
                    const client = clients.find(c => c.id === order.client_id);
                    return (
                      <tr key={order.id}>
                        <td>#{order.id}</td>
                        <td>{client?.name || 'Unknown'}</td>
                        <td>{order.description?.substring(0, 50) || '-'}</td>
                        <td>{getStatusBadge(order.status)}</td>
                        <td>${order.total_value || '0.00'}</td>
                        <td>{new Date(order.created_at).toLocaleDateString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default WorkOrders;
