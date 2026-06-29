import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const TaskUpdate = () => {
  const { id } = useParams();
  const { authFetch } = useAuth();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form fields
  const [taskId, setTaskId] = useState('');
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

  // Load task details and employee list when page opens
  useEffect(() => {

    const fetchTaskAndEmployees = async () => {
      try {

        // Call both APIs at the same time
        const [taskRes, empRes] = await Promise.all([
          authFetch(`http://localhost:5000/api/admin/tasks/${id}`),
          authFetch('http://localhost:5000/api/admin/employees')
        ]);

        // Check both requests are successful
        if (taskRes.ok && empRes.ok) {

          const taskData = await taskRes.json();
          const empData = await empRes.json();

          // Store employee list
          setEmployees(empData);

          // Fill form with task details
          setTaskId(taskData.taskId);
          setTitle(taskData.title);
          setDescription(taskData.description);
          setPriority(taskData.priority);
          setStatus(taskData.status);

          // Store assigned employee ID
          setAssignedTo(
            taskData.assignedTo
              ? taskData.assignedTo._id
              : ''
          );

          // Convert due date into YYYY-MM-DD format
          if (taskData.dueDate) {

            const dateObj = new Date(taskData.dueDate);

            const yyyy = dateObj.getFullYear();

            const mm = String(
              dateObj.getMonth() + 1
            ).padStart(2, '0');

            const dd = String(
              dateObj.getDate()
            ).padStart(2, '0');

            setDueDate(`${yyyy}-${mm}-${dd}`);
          }

        } else {
          setError(
            'Failed to fetch details or employee lists'
          );
        }

      } catch (error) {
        console.error(error);

        setError('Error connecting to server');
      } finally {

        // Stop loading spinner
        setLoading(false);
      }
    };

    // Run function
    fetchTaskAndEmployees();

  }, [id]);


  // Update Task
  const handleSubmit = async (e) => {

    // Prevent page refresh
    e.preventDefault();

    setError('');
    setSuccess('');

    // Check required fields
    if (
      !title ||
      !description ||
      !assignedTo ||
      !dueDate
    ) {
      setError(
        'Please fill out all required fields'
      );
      return;
    }

    // Validate due date
    const selectedDate = new Date(dueDate);

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      setError(
        'Task due date cannot be in the past'
      );
      return;
    }

    setSubmitting(true);

    try {

      // Call Update Task API
      const response = await authFetch(
        `http://localhost:5000/api/admin/tasks/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            title,
            description,
            priority,
            status,
            assignedTo,
            dueDate,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {

        setSuccess(
          'Task info updated successfully!'
        );

        // Redirect after success
        setTimeout(() => {
          navigate('/admin/tasks');
        }, 1500);

      } else {
        setError(
          data.message ||
          'Failed to update task details'
        );
      }

    } catch (error) {

      console.error(error);

      setError('Error contacting server');

    } finally {

      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Retrieving task registry information...</p>
      </div>
    );
  }

  return (
    <div className="glass-panel main-panel">
      <div className="task-details-header mb-6">
        <Link to="/admin/tasks" className="back-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          <span>Cancel & Go Back</span>
        </Link>
      </div>

      <h2>Modify Task: <strong>{taskId}</strong></h2>
      <p className="subtitle">Update parameters, progress, or re-assign this task to another employee.</p>

      {success && <div className="success-banner">{success}</div>}
      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="profile-update-form">
        <div className="form-group-glass">
          <label htmlFor="title">Task Title *</label>
          <div className="input-wrapper-glass">
            <input
              type="text"
              id="title"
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
            <label htmlFor="status">Task Status</label>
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
            {submitting ? 'Updating...' : 'Save Task Details'}
          </button>
          <Link to="/admin/tasks" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
};

export default TaskUpdate;
