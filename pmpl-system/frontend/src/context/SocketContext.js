import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();
export const useSocket = () => useContext(SocketContext);

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [userNotifications, setUserNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;

    const s = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    setSocket(s);

    if (user.role === 'admin') {
      s.emit('join-admin');
      s.on('new-intrusion-alert', (data) => {
        setAlerts(prev => [{ ...data, id: Date.now() }, ...prev]);
      });
    } else {
      s.emit('join-user', user.id);
      s.on('challan-approved', (data) => {
        setUserNotifications(prev => [{ ...data, id: Date.now() }, ...prev]);
      });
    }

    return () => { s.disconnect(); };
  }, [user]);

  const clearAlert = (id) => setAlerts(prev => prev.filter(a => a.id !== id));
  const clearNotification = (id) => setUserNotifications(prev => prev.filter(n => n.id !== id));

  return (
    <SocketContext.Provider value={{ socket, alerts, userNotifications, clearAlert, clearNotification }}>
      {children}
    </SocketContext.Provider>
  );
};
