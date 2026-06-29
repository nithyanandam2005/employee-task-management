import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const EmployeeList = () => {
  const { authFetch } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const fetchEmployees = async () => {
    try {
      const response = await authFetch('http://localhost:5000/api/admin/employees');
      if (response.ok) {
        const data = await response.json();
        setEmployees(data);
        setFilteredEmployees(data);
      } else {
        setError('Failed to load employee list');
      }
    } catch (err) {
      setError('Error contacting server');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Filter employees
  useEffect(() => {
    const result = employees.filter(emp => 
      emp.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredEmployees(result);
    setCurrentPage(1); // Reset to page 1 on filter
  }, [searchQuery, employees]);

  const handleDelete = async (id, name) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete employee "${name}"? Warning: All tasks assigned to this employee will also be permanently deleted!`
    );

    if (!confirmDelete) return;

    try {
      const response = await authFetch(`http://localhost:5000/api/admin/employees/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('Employee deleted successfully.');
        fetchEmployees();
      } else {
        const errData = await response.json();
        alert(errData.message || 'Failed to delete employee');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to the server');
    }
  };

  // Pagination Math
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredEmployees.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Loading employee directory...</p>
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
            placeholder="Search by ID, Name or Email..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <Link to="/admin/employees/create" className="btn-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          <span>Register Employee</span>
        </Link>
      </div>

      {filteredEmployees.length === 0 ? (
        <div className="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="8" y1="12" x2="16" y2="12"></line>
          </svg>
          <p>No employees found in system records.</p>
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Phone Number</th>
                  <th>Created Date</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((emp) => (
                  <tr key={emp._id}>
                    <td><strong>{emp.employeeId}</strong></td>
                    <td>{emp.fullName}</td>
                    <td>{emp.email}</td>
                    <td>{emp.phoneNumber || '-'}</td>
                    <td>{new Date(emp.createdDate).toLocaleDateString()}</td>
                    <td>
                      <div className="table-actions">
                        <Link to={`/admin/employees/update/${emp._id}`} className="action-btn-edit">
                          Edit
                        </Link>
                        <button 
                          onClick={() => handleDelete(emp._id, emp.fullName)}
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

export default EmployeeList;
