import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="glass-panel main-panel profile-page">
      <div className="profile-header">
        <div className="profile-avatar-large">
          {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
        </div>
        <div className="profile-header-info">
          <h2>{user?.fullName}</h2>
          <span className="profile-badge-emp">{user?.employeeId}</span>
        </div>
      </div>

      <div className="profile-details-grid">
        <div className="profile-detail-card">
          <span className="detail-label">Full Name</span>
          <span className="detail-value">{user?.fullName}</span>
        </div>

        <div className="profile-detail-card">
          <span className="detail-label">Email Address</span>
          <span className="detail-value">{user?.email}</span>
        </div>

        <div className="profile-detail-card">
          <span className="detail-label">Phone Number</span>
          <span className="detail-value">{user?.phoneNumber || 'Not provided'}</span>
        </div>

        <div className="profile-detail-card">
          <span className="detail-label">Physical Address</span>
          <span className="detail-value">{user?.address || 'Not provided'}</span>
        </div>

        <div className="profile-detail-card">
          <span className="detail-label">Role Classification</span>
          <span className="detail-value uppercase">{user?.role}</span>
        </div>

        <div className="profile-detail-card">
          <span className="detail-label">Account Created</span>
          <span className="detail-value">
            {user?.createdDate ? new Date(user.createdDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
          </span>
        </div>
      </div>

      <div className="profile-actions">
        <Link to="/employee/profile/update" className="btn-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          <span>Modify Profile Info</span>
        </Link>
      </div>
    </div>
  );
};

export default Profile;
