import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
  const { authFetch } = useAuth();
  
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [empRes, taskRes] = await Promise.all([
          authFetch('http://localhost:5000/api/admin/employees'),
          authFetch('http://localhost:5000/api/admin/tasks')
        ]);

        if (empRes.ok && taskRes.ok) {
          const empData = await empRes.json();
          const taskData = await taskRes.json();
          setEmployees(empData);
          setTasks(taskData);
        } else {
          setError('Failed to fetch some administrative statistics');
        }
      } catch (err) {
        setError('Error connecting to the server');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Loading administrative dashboard...</p>
      </div>
    );
  }

  // Calculate statistics
  const totalEmployees = employees.length;
  const totalTasks = tasks.length;
  const todoTasks = tasks.filter(t => t.status === 'To Do').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="dashboard-content">
      {error && <div className="error-banner">{error}</div>}

      {/* Admin Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card glass-panel total">
          <div className="stat-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          </div>
          <div className="stat-details">
            <h3>Registered Employees</h3>
            <p className="stat-number">{totalEmployees}</p>
          </div>
        </div>

        <div className="stat-card glass-panel tasks">
          <div className="stat-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
          </div>
          <div className="stat-details">
            <h3>Total Tasks Created</h3>
            <p className="stat-number">{totalTasks}</p>
          </div>
        </div>

        <div className="stat-card glass-panel todo">
          <div className="stat-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </div>
          <div className="stat-details">
            <h3>Tasks To Do</h3>
            <p className="stat-number">{todoTasks}</p>
          </div>
        </div>

        <div className="stat-card glass-panel completed">
          <div className="stat-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
          <div className="stat-details">
            <h3>Completed Tasks</h3>
            <p className="stat-number">{completedTasks}</p>
          </div>
        </div>
      </div>

      {/* Progress Section */}
      <div className="dashboard-row">
        <div className="glass-panel progress-chart-panel">
          <h3>Global Task Completion Rate</h3>
          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: `${completionRate}%` }}></div>
          </div>
          <p className="progress-percentage-text">{completionRate}% of all created tasks are completed</p>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="dashboard-row quick-actions-row">
        <div className="glass-panel quick-links-panel">
          <h3>Quick Administration Controls</h3>
          <div className="quick-actions-grid">
            <Link to="/admin/employees/create" className="action-card glass-panel-nested">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><line x1="19" y1="8" x2="19" y2="14"></line><line x1="16" y1="11" x2="22" y2="11"></line></svg>
              <h4>Register Employee</h4>
              <p>Add new staff member and generate ID</p>
            </Link>

            <Link to="/admin/tasks/create" className="action-card glass-panel-nested">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              <h4>Create Task</h4>
              <p>Draft a task and assign to employee</p>
            </Link>

            <Link to="/admin/employees" className="action-card glass-panel-nested">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
              <h4>Manage Employees</h4>
              <p>View, update, or remove employees</p>
            </Link>

            <Link to="/admin/tasks" className="action-card glass-panel-nested">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
              <h4>Monitor Tasks</h4>
              <p>Track statuses, edit tasks, delete records</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
