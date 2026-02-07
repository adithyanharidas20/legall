import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { Briefcase, DollarSign, Calendar, Search, Plus } from 'lucide-react';

function ClientDashboard() {
  const [stats, setStats] = useState(null);
  const [cases, setCases] = useState([]);
  const [payments, setPayments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [advocates, setAdvocates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [appointmentForm, setAppointmentForm] = useState({
    advocate: '',
    date: '',
    time: '',
    purpose: '',
  });
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    advocate: '',
    paymentFor: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, casesRes, paymentsRes, appointmentsRes, advocatesRes] = await Promise.all([
        axios.get('/api/client/dashboard'),
        axios.get('/api/client/cases'),
        axios.get('/api/client/payments'),
        axios.get('/api/appointments'),
        axios.get('/api/client/advocates'),
      ]);
      setStats(statsRes.data.stats);
      setCases(casesRes.data.cases);
      setPayments(paymentsRes.data.payments);
      setAppointments(appointmentsRes.data.appointments);
      setAdvocates(advocatesRes.data.advocates);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/appointments', appointmentForm);
      setShowAppointmentModal(false);
      setAppointmentForm({ advocate: '', date: '', time: '', purpose: '' });
      fetchData();
    } catch (error) {
      console.error('Error creating appointment:', error);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/payments/create-order', paymentForm);
      const options = {
        key: 'rzp_test_SCjI7C4Ypb1VSv',
        amount: response.data.order.amount,
        currency: response.data.order.currency,
        name: 'Legal Case Manager',
        description: paymentForm.paymentFor,
        order_id: response.data.order.id,
        handler: async function (razorpayResponse) {
          try {
            await axios.post('/api/payments/verify', razorpayResponse);
            alert('Payment successful!');
            setShowPaymentModal(false);
            setPaymentForm({ amount: '', advocate: '', paymentFor: '' });
            fetchData();
          } catch (error) {
            alert('Payment verification failed');
          }
        },
        prefill: {
          name: '',
          email: '',
        },
        theme: {
          color: '#40FF00',
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Error creating payment:', error);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Client Dashboard">
        <div className="loading-screen">
          <div className="spinner"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Client Dashboard">
      <div className="grid grid-4" data-testid="client-stats">
        <div className="stat-card">
          <Briefcase size={32} color="var(--accent-primary)" />
          <h3>{stats?.totalCases || 0}</h3>
          <p>Total Cases</p>
        </div>
        <div className="stat-card">
          <Briefcase size={32} color="var(--accent-primary)" />
          <h3>{stats?.activeCases || 0}</h3>
          <p>Active Cases</p>
        </div>
        <div className="stat-card">
          <DollarSign size={32} color="var(--accent-primary)" />
          <h3>{stats?.pendingPayments || 0}</h3>
          <p>Pending Payments</p>
        </div>
        <div className="stat-card">
          <Calendar size={32} color="var(--accent-primary)" />
          <h3>{stats?.upcomingAppointments || 0}</h3>
          <p>Appointments</p>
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
          My Cases
        </button>
        <button
          className={`tab-btn ${activeTab === 'appointments' ? 'active' : ''}`}
          onClick={() => setActiveTab('appointments')}
          data-testid="tab-appointments"
        >
          Appointments
        </button>
        <button
          className={`tab-btn ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
          data-testid="tab-payments"
        >
          Payments
        </button>
        <button
          className={`tab-btn ${activeTab === 'advocates' ? 'active' : ''}`}
          onClick={() => setActiveTab('advocates')}
          data-testid="tab-advocates"
        >
          Find Advocates
        </button>
      </div>

      {activeTab === 'cases' && (
        <div className="card">
          <h2 style={{ marginBottom: '20px', color: 'var(--accent-primary)' }}>My Cases</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Case Number</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Advocate</th>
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
                    <td>{caseItem.advocate?.name || 'N/A'}</td>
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

      {activeTab === 'appointments' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ color: 'var(--accent-primary)' }}>Appointments</h2>
            <button className="btn btn-primary" onClick={() => setShowAppointmentModal(true)} data-testid="add-appointment-btn">
              <Plus size={20} /> Book Appointment
            </button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Advocate</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Purpose</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment._id} data-testid="appointment-row">
                    <td>{appointment.advocate?.name || 'N/A'}</td>
                    <td>{appointment.date ? new Date(appointment.date).toLocaleDateString() : 'N/A'}</td>
                    <td>{appointment.time}</td>
                    <td>{appointment.purpose}</td>
                    <td>
                      <span className={`badge badge-${appointment.status === 'Confirmed' ? 'success' : 'warning'}`}>
                        {appointment.status}
                      </span>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ color: 'var(--accent-primary)' }}>Payments</h2>
            <button className="btn btn-primary" onClick={() => setShowPaymentModal(true)} data-testid="make-payment-btn">
              <Plus size={20} /> Make Payment
            </button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Advocate</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment._id} data-testid="payment-row">
                    <td>{payment.invoiceNumber}</td>
                    <td>{payment.advocate?.name || 'N/A'}</td>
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

      {activeTab === 'advocates' && (
        <div className="card">
          <h2 style={{ marginBottom: '20px', color: 'var(--accent-primary)' }}>Find Advocates</h2>
          <div className="grid grid-3">
            {advocates.map((advocate) => (
              <div className="card" key={advocate._id} style={{ border: '1px solid var(--border-color)' }} data-testid="advocate-card">
                <h3>{advocate.name}</h3>
                <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>{advocate.specialization || 'General'}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{advocate.experience} years experience</p>
                <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>{advocate.email}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {showAppointmentModal && (
        <div className="modal-overlay" onClick={() => setShowAppointmentModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Book Appointment</h2>
            <form onSubmit={handleCreateAppointment}>
              <div className="input-group">
                <label>Select Advocate</label>
                <select
                  value={appointmentForm.advocate}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, advocate: e.target.value })}
                  required
                  data-testid="appointment-advocate-select"
                >
                  <option value="">Select Advocate</option>
                  {advocates.map((advocate) => (
                    <option key={advocate._id} value={advocate._id}>
                      {advocate.name} - {advocate.specialization}
                    </option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Date</label>
                <input
                  type="date"
                  value={appointmentForm.date}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, date: e.target.value })}
                  required
                  data-testid="appointment-date-input"
                />
              </div>
              <div className="input-group">
                <label>Time</label>
                <input
                  type="time"
                  value={appointmentForm.time}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, time: e.target.value })}
                  required
                  data-testid="appointment-time-input"
                />
              </div>
              <div className="input-group">
                <label>Purpose</label>
                <textarea
                  value={appointmentForm.purpose}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, purpose: e.target.value })}
                  required
                  data-testid="appointment-purpose-input"
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" data-testid="submit-appointment-btn">
                  Book Appointment
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAppointmentModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPaymentModal && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Make Payment</h2>
            <form onSubmit={handlePayment}>
              <div className="input-group">
                <label>Select Advocate</label>
                <select
                  value={paymentForm.advocate}
                  onChange={(e) => setPaymentForm({ ...paymentForm, advocate: e.target.value })}
                  required
                  data-testid="payment-advocate-select"
                >
                  <option value="">Select Advocate</option>
                  {advocates.map((advocate) => (
                    <option key={advocate._id} value={advocate._id}>
                      {advocate.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Amount (₹)</label>
                <input
                  type="number"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                  required
                  min="1"
                  data-testid="payment-amount-input"
                />
              </div>
              <div className="input-group">
                <label>Payment For</label>
                <input
                  type="text"
                  value={paymentForm.paymentFor}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentFor: e.target.value })}
                  required
                  placeholder="e.g., Consultation Fee, Case Filing"
                  data-testid="payment-for-input"
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" data-testid="submit-payment-btn">
                  Proceed to Pay
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowPaymentModal(false)}>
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
          flex-wrap: wrap;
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

export default ClientDashboard;