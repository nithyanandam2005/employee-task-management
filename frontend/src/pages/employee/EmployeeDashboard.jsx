import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const EmployeeDashboard = () => {
  const { authFetch } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTasks = async () => {
    try {
      const response = await authFetch('http://localhost:5000/api/employee/tasks');
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      } else {
        setError('Failed to fetch tasks dashboard statistics');
      }
    } catch (err) {
      setError('Error contacting server');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const response = await authFetch(`http://localhost:5000/api/employee/tasks/${taskId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        // Refresh local tasks
        fetchTasks();
      } else {
        const errData = await response.json();
        alert(errData.message || 'Failed to update task status');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating task status');
    }
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  // Calculate statistics
  const totalTasks = tasks.length;
  const todoTasks = tasks.filter(t => t.status === 'To Do').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="dashboard-content">
      {error && <div className="error-banner">{error}</div>}

      {/* Stats Cards Row */}
      <div className="stats-grid">
        <div className="stat-card glass-panel total">
          <div className="stat-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
          </div>
          <div className="stat-details">
            <h3>Total Assigned</h3>
            <p className="stat-number">{totalTasks}</p>
          </div>
        </div>

        <div className="stat-card glass-panel todo">
          <div className="stat-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </div>
          <div className="stat-details">
            <h3>To Do</h3>
            <p className="stat-number">{todoTasks}</p>
          </div>
        </div>

        <div className="stat-card glass-panel progress">
          <div className="stat-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
          <div className="stat-details">
            <h3>In Progress</h3>
            <p className="stat-number">{inProgressTasks}</p>
          </div>
        </div>

        <div className="stat-card glass-panel completed">
          <div className="stat-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
          <div className="stat-details">
            <h3>Completed</h3>
            <p className="stat-number">{completedTasks}</p>
          </div>
        </div>
      </div>

      {/* Progress Section */}
      <div className="dashboard-row">
        <div className="glass-panel progress-chart-panel">
          <h3>Task Completion Rate</h3>
          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: `${completionRate}%` }}></div>
          </div>
          <p className="progress-percentage-text">{completionRate}% of your tasks are completed</p>
        </div>
      </div>

      {/* Quick Tasks Grid */}
      <div className="dashboard-row">
        <div className="glass-panel recent-tasks-panel">
          <div className="panel-header">
            <h3>Recent Pending Tasks</h3>
            <Link to="/employee/tasks" className="panel-action-link">View All Tasks</Link>
          </div>

          {tasks.filter(t => t.status !== 'Completed').length === 0 ? (
            <div className="empty-state">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M8 12h8"></path>
                <path d="M12 8v8"></path>
              </svg>
              <p>No active tasks assigned to you. Hurray!</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Task ID</th>
                    <th>Title</th>
                    <th>Priority</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks
                    .filter(t => t.status !== 'Completed')
                    .slice(0, 5)
                    .map((task) => (
                      <tr key={task._id}>
                        <td><strong>{task.taskId}</strong></td>
                        <td>
                          <Link to={`/employee/tasks/${task._id}`} className="task-title-link">
                            {task.title}
                          </Link>
                        </td>
                        <td>
                          <span className={`priority-badge ${task.priority.toLowerCase()}`}>
                            {task.priority}
                          </span>
                        </td>
                        <td>{new Date(task.dueDate).toLocaleDateString()}</td>
                        <td>
                          <span className={`status-badge ${task.status.toLowerCase().replace(' ', '-')}`}>
                            {task.status}
                          </span>
                        </td>
                        <td>
                          <select 
                            value={task.status} 
                            onChange={(e) => handleStatusChange(task._id, e.target.value)}
                            className="status-selector"
                          >
                            <option value="To Do">To Do</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
