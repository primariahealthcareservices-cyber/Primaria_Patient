  import { useEffect, useState } from 'react';
  import { getNotifications } from '../../../services/doctorService';

  const NotificationsTab = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      getNotifications().then(setNotifications).finally(() => setLoading(false));
    }, []);

    if (loading) return <p className="state-text">Loading notifications...</p>;

    return (
      <div className="card">
        <div className="card-header"><h2>Notifications</h2></div>
        {notifications.length === 0 ? (
          <p className="state-text">You're all caught up.</p>
        ) : (
          <div className="stacked-list">
            {notifications.map((n) => (
              <div className={`list-item ${!n.is_read ? 'unread' : ''}`} key={n.id}>
                <div className="list-item-header">
                  <strong>{n.title}</strong>
                  <span className="muted">{new Date(n.created_at).toLocaleDateString()}</span>
                </div>
                <p>{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  export default NotificationsTab;