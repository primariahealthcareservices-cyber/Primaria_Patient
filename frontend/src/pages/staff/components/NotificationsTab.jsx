// frontend/src/pages/staff/components/NotificationsTab.jsx
import { useEffect, useState } from 'react';
import { getNotifications, markNotificationRead } from '../../../services/staffService';
import './NotificationsTab.css';

const NotificationsTab = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getNotifications().then(setNotifications).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  if (loading) return <p className="state-text">Loading notifications...</p>;

  return (
    <div className="notifications-tab">
      <div className="notifications-tab-heading">
        <h2>Notifications</h2>
        <p>Updates about appointments, registrations, and lab reports.</p>
      </div>

      <div className="card">
        {notifications.length === 0 ? (
          <p className="state-text">You're all caught up.</p>
        ) : (
          <div className="stacked-list">
            {notifications.map((n) => (
              <div className={`list-item ${!n.is_read ? 'unread' : ''}`} key={n.id}>
                <div className="list-item-header">
                  <strong>{n.title}</strong>
                  <span className="muted">{new Date(n.created_at).toLocaleString()}</span>
                </div>
                <p>{n.message}</p>
                {!n.is_read && (
                  <button className="mark-read-btn" onClick={() => markRead(n.id)}>Mark as read</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsTab;