import { useAuth } from '../../../context/AuthContext';
import './ProfileTab.css';   // ← Add this line

const ProfileTab = () => {
  const { user } = useAuth();

  return (
    <div className="tab-container">
      <h2>My Profile</h2>

      <div className="profile-card">
        <div className="profile-item">
          <strong>Full Name:</strong>
          <p>{user?.full_name || 'N/A'}</p>
        </div>

        <div className="profile-item">
          <strong>Email:</strong>
          <p>{user?.email || 'N/A'}</p>
        </div>

        <div className="profile-item">
          <strong>Phone:</strong>
          <p>{user?.phone || 'N/A'}</p>
        </div>

        <div className="profile-item">
          <strong>Role:</strong>
          <p>{user?.role || 'Doctor'}</p>
        </div>
      </div>
    </div>
  );
};

export default ProfileTab;