import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const TaskCreate = () => {
  const { authFetch } = useAuth();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('To Do');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Get current date formatted for the HTML input min attribute (YYYY-MM-DD)
  const getTodayDateString = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  useEffect(() => {
    // Function to get employee list from backend
    const fetchEmployees = async () => {
      try {
        // Call API
        const response = await authFetch(
          'http://localhost:5000/api/admin/employees'
        );

        if (response.ok) {
          // Convert response to JSON
          const data = await response.json();

          // Store employee list
          setEmployees(data);

          // Select first employee by default
          if (data.length > 0) {
            setAssignedTo(data[0]._id);
          }
        } else {
          setError(
            'Failed to load employee list for task assignment'
          );
        }
      } catch (error) {
        console.error(error);

        setError(
          'Error fetching employees from server'
        );
      } finally {
        // Stop loading
        setLoading(false);
      }
    };

    // Run function
    fetchEmployees();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title || !description || !assignedTo || !dueDate) {
      setError('Please fill out all required fields: title, description, employee, and due date');
      return;
    }

    // Check date validation on submit
    const selectedDate = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      setError('Task due date cannot be in the past');
      return;
    }

    setSubmitting(true);
    try {
      const response = await authFetch('http://localhost:5000/api/admin/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          priority,
          status,
          assignedTo,
          dueDate,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`Task created and assigned successfully with ID: ${data.taskId}`);
        // Clear fields
        setTitle('');
        setDescription('');
        setPriority('Medium');
        setStatus('To Do');
        setDueDate('');

        setTimeout(() => {
          navigate('/admin/tasks');
        }, 1500);
      } else {
        setError(data.message || 'Failed to create task');
      }
    } catch (err) {
      setError('Error contacting server');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Initializing task creation workspace...</p>
      </div>
    );
  }

  return (
    <div className="glass-panel main-panel">
      <div className="task-details-header mb-6">
        <Link to="/admin/tasks" className="back-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          <span>Back to Tasks List</span>
        </Link>
      </div>

      <h2>Create New Task</h2>
      <p className="subtitle">Draft a new operational task and assign it to an employee.</p>

      {success && <div className="success-banner">{success}</div>}
      {error && <div className="error-banner">{error}</div>}

      {employees.length === 0 ? (
        <div className="error-banner">
          WARNING: You cannot create tasks because there are no registered employees in the system.
          Please <Link to="/admin/employees/create" style={{ color: '#fff', textDecoration: 'underline' }}>create an employee account</Link> first.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="profile-update-form">
          <div className="form-group-glass">
            <label htmlFor="title">Task Title *</label>
            <div className="input-wrapper-glass">
              <input
                type="text"
                id="title"
                placeholder="Database Migration or Client Onboarding"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group-glass">
            <label htmlFor="description">Task Description *</label>
            <div className="input-wrapper-glass">
              <textarea
                id="description"
                rows="4"
                placeholder="Provide details instructions and expectations for this task..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row-grid">
            <div className="form-group-glass">
              <label htmlFor="assignedTo">Assign To Employee *</label>
              <div className="input-wrapper-glass">
                <select
                  id="assignedTo"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  required
                >
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.fullName} ({emp.employeeId})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group-glass">
              <label htmlFor="dueDate">Due Date *</label>
              <div className="input-wrapper-glass">
                <input
                  type="date"
                  id="dueDate"
                  min={getTodayDateString()}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-row-grid">
            <div className="form-group-glass">
              <label htmlFor="priority">Task Priority</label>
              <div className="input-wrapper-glass">
                <select
                  id="priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div className="form-group-glass">
              <label htmlFor="status">Task Initial Status</label>
              <div className="input-wrapper-glass">
                <select
                  id="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-actions mt-6">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Creating Task...' : 'Create & Assign Task'}
            </button>
            <Link to="/admin/tasks" className="btn-secondary">Cancel</Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default TaskCreate;
