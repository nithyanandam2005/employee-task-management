import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const TaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authFetch } = useAuth();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchTaskDetails = async () => {
      try {
        const response = await authFetch(`http://localhost:5000/api/employee/tasks/${id}`);
        if (response.ok) {
          const data = await response.json();
          setTask(data);
          setStatus(data.status);
        } else {
          const errData = await response.json();
          setError(errData.message || 'Failed to load task details');
        }
      } catch (err) {
        setError('Error connecting to the server');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTaskDetails();
  }, [id]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setUpdating(true);

    try {
      const response = await authFetch(`http://localhost:5000/api/employee/tasks/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        const data = await response.json();
        setTask(data);
        setSuccess('Task status updated successfully!');
      } else {
        const errData = await response.json();
        setError(errData.message || 'Failed to update task status');
      }
    } catch (err) {
      setError('Error connecting to the server');
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Loading task details...</p>
      </div>
    );
  }

  if (error && !task) {
    return (
      <div className="glass-panel main-panel">
        <div className="error-banner">{error}</div>
        <Link to="/employee/tasks" className="btn-secondary mt-4">Back to My Tasks</Link>
      </div>
    );
  }

  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'Completed';

  return (
    <div className="glass-panel main-panel task-details-page">
      <div className="task-details-header">
        <Link to="/employee/tasks" className="back-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          <span>Back to My Tasks</span>
        </Link>
        <div className="task-ids">
          <span className="task-id-badge">{task.taskId}</span>
          {isOverdue && <span className="overdue-badge">Overdue</span>}
        </div>
      </div>

      <div className="task-details-grid">
        <div className="task-info-block">
          <h2>{task.title}</h2>
          
          <div className="task-meta-row">
            <div className="meta-item">
              <span className="meta-label">Priority:</span>
              <span className={`priority-badge ${task.priority.toLowerCase()}`}>
                {task.priority}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Due Date:</span>
              <span className="meta-val">{new Date(task.dueDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Status:</span>
              <span className={`status-badge ${task.status.toLowerCase().replace(' ', '-')}`}>
                {task.status}
              </span>
            </div>
          </div>

          <div className="task-description-box">
            <h3>Description</h3>
            <p>{task.description}</p>
          </div>
        </div>

        <div className="task-status-update-block glass-panel-nested">
          <h3>Update Progress</h3>
          {success && <div className="success-banner">{success}</div>}
          {error && <div className="error-banner">{error}</div>}

          <form onSubmit={handleUpdateStatus} className="status-update-form">
            <div className="form-group-glass">
              <label htmlFor="task-status">Current Task Status</label>
              <div className="input-wrapper-glass">
                <select
                  id="task-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={updating}>
              {updating ? 'Updating...' : 'Save Status Change'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskDetails;
