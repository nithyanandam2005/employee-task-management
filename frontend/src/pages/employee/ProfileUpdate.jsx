import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProfileUpdate = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [address, setAddress] = useState(user?.address || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updating, setUpdating] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!fullName || !email) {
      setError('Name and Email are required fields');
      return;
    }

    if (password) {
      if (password.length < 6) {
        setError('Password must be at least 6 characters long');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
    }

    setUpdating(true);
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

      await updateProfile(updateData);
      setSuccess('Profile updated successfully!');
      
      // Clear password fields
      setPassword('');
      setConfirmPassword('');

      setTimeout(() => {
        navigate('/employee/profile');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="glass-panel main-panel profile-update-page">
      <div className="task-details-header mb-6">
        <Link to="/employee/profile" className="back-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          <span>Cancel & Go Back</span>
        </Link>
      </div>

      <h2>Modify Profile Information</h2>
      <p className="subtitle">Update your personal account credentials and details below</p>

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
          <span>Security Updates (Leave blank to keep current password)</span>
        </div>

        <div className="form-row-grid">
          <div className="form-group-glass">
            <label htmlFor="password">New Password</label>
            <div className="input-wrapper-glass">
              <input 
                type="password" 
                id="password" 
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group-glass">
            <label htmlFor="confirmPassword">Confirm New Password</label>
            <div className="input-wrapper-glass">
              <input 
                type="password" 
                id="confirmPassword" 
                placeholder="Re-type new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="form-actions mt-6">
          <button type="submit" className="btn-primary" disabled={updating}>
            {updating ? 'Saving Changes...' : 'Save Profile Details'}
          </button>
          <Link to="/employee/profile" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
};

export default ProfileUpdate;
