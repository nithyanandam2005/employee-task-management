import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const TaskList = () => {
  const { authFetch } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtering and Searching
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const fetchTasks = async () => {
    try {
      const response = await authFetch('http://localhost:5000/api/admin/tasks');
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
        setFilteredTasks(data);
      } else {
        setError('Failed to load tasks database');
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

  // Filter tasks whenever search or filter values change
  useEffect(() => {

    // Start with all tasks
    let result = tasks;

    // Filter by status
    if (statusFilter !== 'All') {
      result = result.filter(
        task => task.status === statusFilter
      );
    }

    // Filter by priority
    if (priorityFilter !== 'All') {
      result = result.filter(
        task => task.priority === priorityFilter
      );
    }

    // Search by Task Title, Task ID, Employee Name or Employee ID
    if (searchQuery.trim() !== '') {

      const query = searchQuery.toLowerCase();

      result = result.filter(task =>
        task.title.toLowerCase().includes(query) ||
        task.taskId.toLowerCase().includes(query) ||

        (task.assignedTo &&
          task.assignedTo.fullName
            .toLowerCase()
            .includes(query)) ||

        (task.assignedTo &&
          task.assignedTo.employeeId
            .toLowerCase()
            .includes(query))
      );
    }

    // Store filtered tasks
    setFilteredTasks(result);

    // Return to first page after filtering
    setCurrentPage(1);

  }, [
    searchQuery,
    statusFilter,
    priorityFilter,
    tasks
  ]);
  const handleDelete = async (id, title) => {

    // Ask for confirmation before deleting
    const confirmDelete = window.confirm(
      `Are you sure you want to delete task "${title}"?`
    );

    // Stop if user clicks Cancel
    if (!confirmDelete) return;

    try {
      // Call Delete API
      const response = await authFetch(
        `http://localhost:5000/api/admin/tasks/${id}`,
        {
          method: 'DELETE',
        }
      );

      // If task deleted successfully
      if (response.ok) {
        alert('Task deleted successfully.');

        // Reload task list
        fetchTasks();
      } else {
        // Get error message from backend
        const errData = await response.json();

        alert(
          errData.message ||
          'Failed to delete task'
        );
      }
    } catch (error) {
      console.error(error);

      // Server connection error
      alert('Error contacting the server');
    }
  };

  // Pagination Math
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredTasks.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Loading task registry...</p>
      </div>
    );
  }

  return (
    <div className="glass-panel main-panel">
      {error && <div className="error-banner">{error}</div>}

      <div className="filters-container">
        <div className="search-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input
            type="text"
            placeholder="Search by ID, title, or assignee..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-selects">
          <div className="filter-select-group">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="filter-select-group">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <Link to="/admin/tasks/create" className="btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Create Task</span>
          </Link>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="8" y1="12" x2="16" y2="12"></line>
          </svg>
          <p>No tasks matched the filters.</p>
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task ID</th>
                  <th>Title</th>
                  <th>Assigned Employee</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((task) => (
                  <tr key={task._id}>
                    <td><strong>{task.taskId}</strong></td>
                    <td>{task.title}</td>
                    <td>
                      {task.assignedTo ? (
                        <span>{task.assignedTo.fullName} (<strong>{task.assignedTo.employeeId}</strong>)</span>
                      ) : (
                        <span className="text-muted">Unassigned</span>
                      )}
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
                      <div className="table-actions">
                        <Link to={`/admin/tasks/update/${task._id}`} className="action-btn-edit">
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(task._id, task.title)}
                          className="action-btn-delete"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pagination-controls">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="pagination-btn"
              >
                Previous
              </button>
              <span className="pagination-text">Page {currentPage} of {totalPages}</span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="pagination-btn"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TaskList;
