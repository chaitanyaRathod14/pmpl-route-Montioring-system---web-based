import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const adminNav = [
  { section: 'Overview', items: [
    { icon: '📊', label: 'Dashboard', path: '/admin/dashboard' },
    { icon: '📋', label: 'All Challans', path: '/admin/challans' },
    { icon: '👥', label: 'Registered Users', path: '/admin/users' },
  ]},
  { section: 'Tools', items: [
    { icon: '🔬', label: 'IoT Simulator', path: '/admin/simulator' },
  ]},
];

const userNav = [
  { section: 'My Portal', items: [
    { icon: '🏠', label: 'Dashboard', path: '/user/dashboard' },
    { icon: '📄', label: 'My Challans', path: '/user/challans' },
  ]},
];

const Layout = ({ children, role }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const nav = role === 'admin' ? adminNav : userNav;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="brand">
            <div className="logo-icon">🚌</div>
            <div className="brand-text">
              <h2>PMPL</h2>
              <p>Route Monitor</p>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {nav.map(section => (
            <div className="nav-section" key={section.section}>
              <div className="nav-label">{section.section}</div>
              {section.items.map(item => (
                <button
                  key={item.path}
                  className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                  onClick={() => navigate(item.path)}
                >
                  <span className="icon">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="user-details">
              <h4>{user?.name}</h4>
              <p>{role === 'admin' ? `Badge: ${user?.badgeNumber || 'N/A'}` : user?.vehicleNumber}</p>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>⬅ Logout</button>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;
