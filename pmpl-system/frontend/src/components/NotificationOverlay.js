import React from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const NotificationOverlay = () => {
  const { user } = useAuth();
  const { alerts, userNotifications, clearAlert, clearNotification } = useSocket();

  if (!user) return null;

  const items = user.role === 'admin'
    ? alerts.map(a => ({ ...a, type: 'alert' }))
    : userNotifications.map(n => ({ ...n, type: 'success' }));

  if (items.length === 0) return null;

  return (
    <div className="notif-overlay">
      {items.map(item => (
        <div key={item.id} className={`notif-item ${item.type}`}>
          <span style={{ fontSize: 20 }}>{item.type === 'alert' ? '🚨' : '⚠️'}</span>
          <div style={{ flex: 1 }}>
            {item.type === 'alert' ? (
              <>
                <div style={{ fontWeight: 600, fontSize: 13, color: '#e74c3c', marginBottom: 3 }}>
                  Lane Intrusion Detected!
                </div>
                <div style={{ fontSize: 12, color: '#8a9bb0' }}>
                  Vehicle: <strong style={{ color: '#e8edf2' }}>{item.vehicleNumber}</strong> — {item.route}
                </div>
                <div style={{ fontSize: 11, color: '#8a9bb0', marginTop: 2 }}>
                  {new Date(item.timestamp).toLocaleTimeString('en-IN')}
                </div>
              </>
            ) : (
              <>
                <div style={{ fontWeight: 600, fontSize: 13, color: '#27ae60', marginBottom: 3 }}>
                  Challan Approved!
                </div>
                <div style={{ fontSize: 12, color: '#8a9bb0' }}>
                  {item.message}
                </div>
              </>
            )}
          </div>
          <button
            onClick={() => item.type === 'alert' ? clearAlert(item.id) : clearNotification(item.id)}
            style={{ background: 'none', border: 'none', color: '#8a9bb0', cursor: 'pointer', fontSize: 16, padding: 0 }}
          >✕</button>
        </div>
      ))}
    </div>
  );
};

export default NotificationOverlay;
