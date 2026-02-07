import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { Briefcase, Users, DollarSign, UserPlus, FileText, Plus } from 'lucide-react';

function AdvocateDashboard() {
  const [stats, setStats] = useState(null);
  const [cases, setCases] = useState([]);
  const [clients, setClients] = useState([]);
  const [juniors, setJuniors] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showCaseModal, setShowCaseModal] = useState(false);
  const [showJuniorModal, setShowJuniorModal] = useState(false);
  const [caseForm, setCaseForm] = useState({
    caseNumber: '',
    title: '',
    description: '',
    caseType: 'Criminal',
    client: '',
    court: '',
    nextHearing: '',
  });
  const [juniorForm, setJuniorForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, casesRes, clientsRes, juniorsRes, paymentsRes] = await Promise.all([
        axios.get('/api/advocate/dashboard'),
        axios.get('/api/cases'),
        axios.get('/api/advocate/clients'),
        axios.get('/api/advocate/juniors'),
        axios.get('/api/advocate/payments'),
      ]);
      setStats(statsRes.data.stats);
      setCases(casesRes.data.cases);
      setClients(clientsRes.data.clients);
      setJuniors(juniorsRes.data.juniors);
      setPayments(paymentsRes.data.payments);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCase = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/cases', caseForm);
      setShowCaseModal(false);
      setCaseForm({
        caseNumber: '',
        title: '',
        description: '',
        caseType: 'Criminal',
        client: '',
        court: '',
        nextHearing: '',
      });
      fetchData();
    } catch (error) {
      console.error('Error creating case:', error);
    }
  };

  const handleAddJunior = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/advocate/juniors', juniorForm);
      setShowJuniorModal(false);
      setJuniorForm({ name: '', email: '', password: '', phone: '' });
      fetchData();
    } catch (error) {
      console.error('Error adding junior:', error);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Advocate Dashboard">
        <div className="loading-screen">
          <div className="spinner"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Advocate Dashboard">
      <div className="grid grid-4" data-testid="advocate-stats">
        <div className="stat-card">
          <Briefcase size={32} color="var(--accent-primary)" />
          <h3>{stats?.totalCases || 0}</h3>
          <p>Total Cases</p>
        </div>
        <div className="stat-card">
          <Users size={32} color="var(--accent-primary)" />
          <h3>{stats?.totalClients || 0}</h3>
          <p>Total Clients</p>
        </div>
        <div className="stat-card">
          <UserPlus size={32} color="var(--accent-primary)" />
          <h3>{stats?.totalJuniors || 0}</h3>
          <p>Junior Advocates</p>
        </div>
        <div className="stat-card">
          <DollarSign size={32} color="var(--accent-primary)" />
          <h3>₹{((stats?.totalRevenue || 0) / 100).toFixed(2)}</h3>
          <p>Total Revenue</p>
        </div>
      </div>

      <div className="tabs" style={{ marginTop: '32px', marginBottom: '20px' }}>
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
          data-testid="tab-overview"
        >
          Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'cases' ? 'active' : ''}`}
          onClick={() => setActiveTab('cases')}
          data-testid="tab-cases"
        >
          Cases
        </button>
        <button
          className={`tab-btn ${activeTab === 'clients' ? 'active' : ''}`}
          onClick={() => setActiveTab('clients')}
          data-testid="tab-clients"
        >
          Clients
        </button>
        <button
          className={`tab-btn ${activeTab === 'juniors' ? 'active' : ''}`}
          onClick={() => setActiveTab('juniors')}
          data-testid="tab-juniors"
        >
          Junior Advocates
        </button>
        <button
          className={`tab-btn ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
          data-testid="tab-payments"
        >
          Payments
        </button>
      </div>

      {activeTab === 'cases' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ color: 'var(--accent-primary)' }}>Cases</h2>
            <button className="btn btn-primary" onClick={() => setShowCaseModal(true)} data-testid="add-case-btn">
              <Plus size={20} /> Add Case
            </button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Case Number</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Client</th>
                  <th>Status</th>
                  <th>Next Hearing</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((caseItem) => (
                  <tr key={caseItem._id} data-testid="case-row">
                    <td>{caseItem.caseNumber}</td>
                    <td>{caseItem.title}</td>
                    <td>{caseItem.caseType}</td>
                    <td>{caseItem.client?.name || 'N/A'}</td>
                    <td>
                      <span className={`badge badge-${caseItem.status === 'Open' || caseItem.status === 'In Progress' ? 'warning' : 'success'}`}>
                        {caseItem.status}
                      </span>
                    </td>
                    <td>{caseItem.nextHearing ? new Date(caseItem.nextHearing).toLocaleDateString() : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'clients' && (
        <div className="card">
          <h2 style={{ marginBottom: '20px', color: 'var(--accent-primary)' }}>Clients</h2>
          <div className="grid grid-3">
            {clients.map((client) => (
              <div className="card" key={client._id} data-testid="client-card">
                <h3>{client.name}</h3>
                <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>{client.email}</p>
                <p style={{ color: 'var(--text-secondary)' }}>{client.phone}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'juniors' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ color: 'var(--accent-primary)' }}>Junior Advocates</h2>
            <button className="btn btn-primary" onClick={() => setShowJuniorModal(true)} data-testid="add-junior-btn">
              <Plus size={20} /> Add Junior
            </button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {juniors.map((junior) => (
                  <tr key={junior._id} data-testid="junior-row">
                    <td>{junior.name}</td>
                    <td>{junior.email}</td>
                    <td>{junior.phone || 'N/A'}</td>
                    <td>
                      <span className="badge badge-success">{junior.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="card">
          <h2 style={{ marginBottom: '20px', color: 'var(--accent-primary)' }}>Payments</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Client</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment._id} data-testid="payment-row">
                    <td>{payment.invoiceNumber}</td>
                    <td>{payment.client?.name || 'N/A'}</td>
                    <td>₹{(payment.amount / 100).toFixed(2)}</td>
                    <td>
                      <span className={`badge badge-${payment.status === 'paid' ? 'success' : payment.status === 'failed' ? 'error' : 'warning'}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td>{payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showCaseModal && (
        <div className="modal-overlay" onClick={() => setShowCaseModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add New Case</h2>
            <form onSubmit={handleCreateCase}>
              <div className="input-group">
                <label>Case Number</label>
                <input
                  type="text"
                  value={caseForm.caseNumber}
                  onChange={(e) => setCaseForm({ ...caseForm, caseNumber: e.target.value })}
                  required
                  data-testid="case-number-input"
                />
              </div>
              <div className="input-group">
                <label>Title</label>
                <input
                  type="text"
                  value={caseForm.title}
                  onChange={(e) => setCaseForm({ ...caseForm, title: e.target.value })}
                  required
                  data-testid="case-title-input"
                />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea
                  value={caseForm.description}
                  onChange={(e) => setCaseForm({ ...caseForm, description: e.target.value })}
                  required
                  data-testid="case-description-input"
                />
              </div>
              <div className="input-group">
                <label>Case Type</label>
                <select
                  value={caseForm.caseType}
                  onChange={(e) => setCaseForm({ ...caseForm, caseType: e.target.value })}
                  data-testid="case-type-select"
                >
                  <option value="Criminal">Criminal</option>
                  <option value="Civil">Civil</option>
                  <option value="Family">Family</option>
                  <option value="Corporate">Corporate</option>
                  <option value="Property">Property</option>
                  <option value="Tax">Tax</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="input-group">
                <label>Client</label>
                <select
                  value={caseForm.client}
                  onChange={(e) => setCaseForm({ ...caseForm, client: e.target.value })}
                  required
                  data-testid="case-client-select"
                >
                  <option value="">Select Client</option>
                  {clients.map((client) => (
                    <option key={client._id} value={client._id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" data-testid="submit-case-btn">
                  Create Case
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCaseModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showJuniorModal && (
        <div className="modal-overlay" onClick={() => setShowJuniorModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Junior Advocate</h2>
            <form onSubmit={handleAddJunior}>
              <div className="input-group">
                <label>Name</label>
                <input
                  type="text"
                  value={juniorForm.name}
                  onChange={(e) => setJuniorForm({ ...juniorForm, name: e.target.value })}
                  required
                  data-testid="junior-name-input"
                />
              </div>
              <div className="input-group">
                <label>Email</label>
                <input
                  type="email"
                  value={juniorForm.email}
                  onChange={(e) => setJuniorForm({ ...juniorForm, email: e.target.value })}
                  required
                  data-testid="junior-email-input"
                />
              </div>
              <div className="input-group">
                <label>Password</label>
                <input
                  type="password"
                  value={juniorForm.password}
                  onChange={(e) => setJuniorForm({ ...juniorForm, password: e.target.value })}
                  required
                  minLength="6"
                  data-testid="junior-password-input"
                />
              </div>
              <div className="input-group">
                <label>Phone</label>
                <input
                  type="tel"
                  value={juniorForm.phone}
                  onChange={(e) => setJuniorForm({ ...juniorForm, phone: e.target.value })}
                  data-testid="junior-phone-input"
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" data-testid="submit-junior-btn">
                  Add Junior
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowJuniorModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .tabs {
          display: flex;
          gap: 8px;
          border-bottom: 2px solid var(--border-color);
          padding-bottom: 8px;
        }
        .tab-btn {
          padding: 12px 24px;
          background: none;
          border: none;
          color: var(--text-secondary);
          font-weight: 600;
          cursor: pointer;
          border-radius: 8px;
          transition: all 0.3s ease;
        }
        .tab-btn:hover {
          background: var(--bg-secondary);
          color: var(--text-primary);
        }
        .tab-btn.active {
          background: rgba(64, 255, 0, 0.1);
          color: var(--accent-primary);
        }
      `}</style>
    </DashboardLayout>
  );
}

export default AdvocateDashboard;