import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { CheckSquare, Clock, AlertCircle, CheckCircle } from 'lucide-react';

function JuniorDashboard() {
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tasks');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, tasksRes, casesRes] = await Promise.all([
        axios.get('/api/junior/dashboard'),
        axios.get('/api/junior/tasks'),
        axios.get('/api/junior/cases'),
      ]);
      setStats(statsRes.data.stats);
      setTasks(tasksRes.data.tasks);
      setCases(casesRes.data.cases);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      await axios.put(`/api/junior/tasks/${taskId}`, updates);
      fetchData();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Junior Advocate Dashboard">
        <div className="loading-screen">
          <div className="spinner"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Junior Advocate Dashboard">
      <div className="grid grid-4" data-testid="junior-stats">
        <div className="stat-card">
          <CheckSquare size={32} color="var(--accent-primary)" />
          <h3>{stats?.totalTasks || 0}</h3>
          <p>Total Tasks</p>
        </div>
        <div className="stat-card">
          <Clock size={32} color="var(--accent-primary)" />
          <h3>{stats?.pendingTasks || 0}</h3>
          <p>Pending Tasks</p>
        </div>
        <div className="stat-card">
          <CheckCircle size={32} color="var(--accent-primary)" />
          <h3>{stats?.completedTasks || 0}</h3>
          <p>Completed Tasks</p>
        </div>
        <div className="stat-card">
          <AlertCircle size={32} color="var(--warning)" />
          <h3>{stats?.overdueTasks || 0}</h3>
          <p>Overdue Tasks</p>
        </div>
      </div>

      <div className="tabs" style={{ marginTop: '32px', marginBottom: '20px' }}>
        <button
          className={`tab-btn ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
          data-testid="tab-tasks"
        >
          My Tasks
        </button>
        <button
          className={`tab-btn ${activeTab === 'cases' ? 'active' : ''}`}
          onClick={() => setActiveTab('cases')}
          data-testid="tab-cases"
        >
          Assigned Cases
        </button>
      </div>

      {activeTab === 'tasks' && (
        <div className="card">
          <h2 style={{ marginBottom: '20px', color: 'var(--accent-primary)' }}>My Tasks</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Case</th>
                  <th>Assigned By</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task._id} data-testid="task-row">
                    <td>{task.title}</td>
                    <td>{task.case?.caseNumber || 'N/A'}</td>
                    <td>{task.assignedBy?.name || 'N/A'}</td>
                    <td>{task.deadline ? new Date(task.deadline).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <span className={`badge badge-${task.status === 'Completed' ? 'success' : task.status === 'Overdue' ? 'error' : 'warning'}`}>
                        {task.status}
                      </span>
                    </td>
                    <td>{task.progress}%</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {task.status !== 'Completed' && (
                          <button
                            className="btn btn-primary"
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                            onClick={() => handleUpdateTask(task._id, { status: 'Completed', progress: 100 })}
                            data-testid="complete-task-btn"
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'cases' && (
        <div className="card">
          <h2 style={{ marginBottom: '20px', color: 'var(--accent-primary)' }}>Assigned Cases</h2>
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

export default JuniorDashboard;