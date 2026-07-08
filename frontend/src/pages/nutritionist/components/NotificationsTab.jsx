// frontend/src/pages/nutritionist/components/NotificationsTab.jsx
import { useEffect, useState } from 'react';
import { getNotifications, markNotificationRead } from '../../../services/nutritionistService';

const NotificationsTab = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const data = await getNotifications();
      setNotifications(data);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, is_read: true } : n)
      );
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };

  if (loading) return <p className="state-text">Loading notifications...</p>;

  return (
    <div className="card">
      <div className="card-header">
        <h2>Notifications</h2>
        <button onClick={fetchNotifications} className="btn btn-sm">Refresh</button>
      </div>

      {notifications.length === 0 ? (
        <p className="state-text">You're all caught up.</p>
      ) : (
        <div className="stacked-list">
          {notifications.map((n) => (
            <div 
              className={`list-item ${!n.is_read ? 'unread' : ''}`} 
              key={n.id}
              onClick={() => !n.is_read && handleMarkAsRead(n.id)}
            >
              <div className="list-item-header">
                <strong>{n.title}</strong>
                <span className="muted">{new Date(n.created_at).toLocaleDateString()}</span>
              </div>
              <p>{n.message}</p>
              
              {!n.is_read && (
                <button 
                  className="mark-read-btn" 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    handleMarkAsRead(n.id); 
                  }}
                >
                  Mark as Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsTab;