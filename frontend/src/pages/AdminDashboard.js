import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { Users, Briefcase, FileText, DollarSign, CheckCircle, XCircle } from 'lucide-react';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [advocates, setAdvocates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, advocatesRes] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/advocates'),
      ]);
      setStats(statsRes.data.stats);
      setAdvocates(advocatesRes.data.advocates);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (advocateId, status) => {
    try {
      await axios.put(`/api/admin/advocates/${advocateId}/status`, { status });
      fetchData();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Admin Dashboard">
        <div className="loading-screen">
          <div className="spinner"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="grid grid-4" data-testid="admin-stats">
        <div className="stat-card">
          <Users size={32} color="var(--accent-primary)" />
          <h3>{stats?.totalAdvocates || 0}</h3>
          <p>Total Advocates</p>
        </div>
        <div className="stat-card">
          <Users size={32} color="var(--accent-primary)" />
          <h3>{stats?.totalClients || 0}</h3>
          <p>Total Clients</p>
        </div>
        <div className="stat-card">
          <Briefcase size={32} color="var(--accent-primary)" />
          <h3>{stats?.totalCases || 0}</h3>
          <p>Total Cases</p>
        </div>
        <div className="stat-card">
          <DollarSign size={32} color="var(--accent-primary)" />
          <h3>₹{((stats?.totalRevenue || 0) / 100).toFixed(2)}</h3>
          <p>Total Revenue</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: '24px' }}>
        <h2 style={{ marginBottom: '20px', color: 'var(--accent-primary)' }}>Advocate Management</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Specialization</th>
                <th>Experience</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {advocates.map((advocate) => (
                <tr key={advocate._id} data-testid="advocate-row">
                  <td>{advocate.name}</td>
                  <td>{advocate.email}</td>
                  <td>{advocate.specialization || 'N/A'}</td>
                  <td>{advocate.experience ? `${advocate.experience} years` : 'N/A'}</td>
                  <td>
                    <span className={`badge badge-${advocate.status === 'approved' || advocate.status === 'active' ? 'success' : advocate.status === 'pending' ? 'warning' : 'error'}`}>
                      {advocate.status}
                    </span>
                  </td>
                  <td>
                    {advocate.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="btn btn-primary"
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                          onClick={() => handleStatusChange(advocate._id, 'approved')}
                          data-testid="approve-btn"
                        >
                          <CheckCircle size={16} /> Approve
                        </button>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                          onClick={() => handleStatusChange(advocate._id, 'rejected')}
                          data-testid="reject-btn"
                        >
                          <XCircle size={16} /> Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AdminDashboard;