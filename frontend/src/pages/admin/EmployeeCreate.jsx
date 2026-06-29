import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const EmployeeCreate = () => {
  const { authFetch } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validations
    if (!fullName || !email || !password) {
      setError('Please fill out all required fields: full name, email, and password');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setSubmitting(true);
    try {
      const response = await authFetch('http://localhost:5000/api/admin/employees', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          password,
          phoneNumber,
          address,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`Employee ${data.fullName} registered successfully with ID: ${data.employeeId}`);
        // Clear fields
        setFullName('');
        setEmail('');
        setPassword('');
        setPhoneNumber('');
        setAddress('');
        
        setTimeout(() => {
          navigate('/admin/employees');
        }, 1500);
      } else {
        setError(data.message || 'Failed to register employee');
      }
    } catch (err) {
      setError('Error contacting server');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="glass-panel main-panel">
      <div className="task-details-header mb-6">
        <Link to="/admin/employees" className="back-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          <span>Back to Employee List</span>
        </Link>
      </div>

      <h2>Register New Employee Account</h2>
      <p className="subtitle">Add a new team member. A unique sequential Employee ID will be automatically generated.</p>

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
                placeholder="John Doe"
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
                placeholder="john.doe@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="form-row-grid">
          <div className="form-group-glass">
            <label htmlFor="password">Initial Password *</label>
            <div className="input-wrapper-glass">
              <input 
                type="password" 
                id="password" 
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group-glass">
            <label htmlFor="phoneNumber">Phone Number</label>
            <div className="input-wrapper-glass">
              <input 
                type="text" 
                id="phoneNumber" 
                placeholder="9876543210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="form-group-glass">
          <label htmlFor="address">Physical Address</label>
          <div className="input-wrapper-glass">
            <input 
              type="text" 
              id="address" 
              placeholder="123 Corporate Blvd, Suite 400"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
        </div>

        <div className="form-actions mt-6">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Creating Employee...' : 'Register Employee'}
          </button>
          <Link to="/admin/employees" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
};

export default EmployeeCreate;
