import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import './index.css';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminChallans from './pages/AdminChallans';
import AdminSimulator from './pages/AdminSimulator';
import AdminUsers from './pages/AdminUsers';
import UserDashboard from './pages/UserDashboard';
import UserChallans from './pages/UserChallans';
import Layout from './components/Layout';
import NotificationOverlay from './components/NotificationOverlay';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'} replace />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <>
      <NotificationOverlay />
      <Routes>
        <Route path="/" element={<Navigate to={user ? (user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard') : '/login'} replace />} />
        <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'} /> : <LoginPage />} />
        <Route path="/register" element={user ? <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'} /> : <RegisterPage />} />

        {/* Admin Routes */}
        <Route path="/admin/*" element={
          <ProtectedRoute role="admin">
            <Layout role="admin">
              <Routes>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="challans" element={<AdminChallans />} />
                <Route path="simulator" element={<AdminSimulator />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="*" element={<Navigate to="/admin/dashboard" />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />

        {/* User Routes */}
        <Route path="/user/*" element={
          <ProtectedRoute role="user">
            <Layout role="user">
              <Routes>
                <Route path="dashboard" element={<UserDashboard />} />
                <Route path="challans" element={<UserChallans />} />
                <Route path="*" element={<Navigate to="/user/dashboard" />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <Toaster
            position="top-right"
            toastOptions={{
              style: { background: '#162032', border: '1px solid rgba(240,165,0,0.3)', color: '#e8edf2' },
            }}
          />
          <AppRoutes />
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
