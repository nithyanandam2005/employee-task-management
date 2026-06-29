import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const EmployeeUpdate = () => {
// Get employee ID from URL
const { id } = useParams();

// Custom fetch function with JWT token
const { authFetch } = useAuth();

// Navigate to another page
const navigate = useNavigate();

// Employee details states
const [employeeId, setEmployeeId] = useState('');
const [fullName, setFullName] = useState('');
const [email, setEmail] = useState('');
const [phoneNumber, setPhoneNumber] = useState('');
const [address, setAddress] = useState('');
const [password, setPassword] = useState('');
  
// Page states
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');
const [success, setSuccess] = useState('');
const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchEmployeeDetails = async () => {
      try {
        const response = await authFetch(`http://localhost:5000/api/admin/employees/${id}`);
        if (response.ok) {
          const data = await response.json();
          setEmployeeId(data.employeeId);
          setFullName(data.fullName);
          setEmail(data.email);
          setPhoneNumber(data.phoneNumber || '');
          setAddress(data.address || '');
        } else {
          setError('Failed to load employee details');
        }
      } catch (err) {
        setError('Error connecting to the server');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployeeDetails();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!fullName || !email) {
      setError('Full Name and Email are required fields');
      return;
    }

    if (password && password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setSubmitting(true);
    try {
      const updateData = {
        fullName,
        email,
        phoneNumber,
        address,
      };

      if (password) {
        updateData.password = password;
      }

      const response = await authFetch(`http://localhost:5000/api/admin/employees/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updateData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`Employee info updated successfully!`);
        setPassword('');
        setTimeout(() => {
          navigate('/admin/employees');
        }, 1500);
      } else {
        setError(data.message || 'Failed to update employee details');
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
        <p>Retrieving employee info...</p>
      </div>
    );
  }

  return (
    <div className="glass-panel main-panel">
      <div className="task-details-header mb-6">
        <Link to="/admin/employees" className="back-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          <span>Cancel & Go Back</span>
        </Link>
      </div>

      <h2>Modify Employee Information: <strong>{employeeId}</strong></h2>
      <p className="subtitle">Update account details or reset credentials for this staff member.</p>

      {success && <div className="success-banner">{success}</div>}
      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="profile-update-form">
        <div className="form-row-grid">
          <div className="form-group-glass">
            <label htmlFor="fullName">Full Name *</label>
            <div className="input-wrapper-glass">
              <input 
                type="text" 
                id="fullName" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group-glass">
            <label htmlFor="email">Email Address *</label>
            <div className="input-wrapper-glass">
              <input 
                type="email" 
                id="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="form-row-grid">
          <div className="form-group-glass">
            <label htmlFor="phoneNumber">Phone Number</label>
            <div className="input-wrapper-glass">
              <input 
                type="text" 
                id="phoneNumber" 
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group-glass">
            <label htmlFor="address">Physical Address</label>
            <div className="input-wrapper-glass">
              <input 
                type="text" 
                id="address" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="form-section-divider">
          <span>Password Reset (Leave blank to keep current password)</span>
        </div>

        <div className="form-group-glass">
          <label htmlFor="password">Reset Password</label>
          <div className="input-wrapper-glass">
            <input 
              type="password" 
              id="password" 
              placeholder="Enter new password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        <div className="form-actions mt-6">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Updating...' : 'Save Employee Details'}
          </button>
          <Link to="/admin/employees" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
};

export default EmployeeUpdate;
