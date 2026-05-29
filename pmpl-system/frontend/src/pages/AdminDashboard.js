import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { alerts } = useSocket();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentChallans, setRecentChallans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, challansRes] = await Promise.all([
          axios.get(`${API}/admin/stats`),
          axios.get(`${API}/admin/challans/all?limit=5`),
        ]);
        setStats(statsRes.data);
        setRecentChallans(challansRes.data.challans);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div className="spinner" style={{ width: 36, height: 36 }} />
    </div>
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome, {user?.designation || 'Officer'} {user?.name} — Badge: {user?.badgeNumber || 'N/A'}</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/simulator')}>
          🔬 Open IoT Simulator
        </button>
      </div>

      <div className="page-body">
        {/* Live alerts */}
        {alerts.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 14, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
              🚨 Live Intrusion Alerts ({alerts.length})
            </h3>
            {alerts.slice(0, 3).map(a => (
              <div className="alert-banner" key={a.id}>
                <span className="alert-icon">🚨</span>
                <div className="alert-body" style={{ flex: 1 }}>
                  <h4>Vehicle Entered Bus Lane — {a.vehicleNumber}</h4>
                  <p>Route: {a.route} | Stop: {a.busStop} | Owner: {a.ownerName || 'Unknown'}</p>
                  <p style={{ marginTop: 4 }}>Sensor: {a.sensorData?.sensorId} | Signal: {a.sensorData?.signal}</p>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/admin/challans')}>
                  Review
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card gold">
            <div className="stat-icon">📋</div>
            <div className="stat-value">{stats?.totalChallans ?? 0}</div>
            <div className="stat-label">Total Challans</div>
          </div>
          <div className="stat-card red">
            <div className="stat-icon">⏳</div>
            <div className="stat-value">{stats?.pendingChallans ?? 0}</div>
            <div className="stat-label">Pending Review</div>
          </div>
          <div className="stat-card green">
            <div className="stat-icon">✅</div>
            <div className="stat-value">{stats?.approvedChallans ?? 0}</div>
            <div className="stat-label">Approved</div>
          </div>
          <div className="stat-card blue">
            <div className="stat-icon">💰</div>
            <div className="stat-value">{stats?.paidChallans ?? 0}</div>
            <div className="stat-label">Paid</div>
          </div>
          <div className="stat-card gold">
            <div className="stat-icon">👥</div>
            <div className="stat-value">{stats?.totalUsers ?? 0}</div>
            <div className="stat-label">Registered Users</div>
          </div>
          <div className="stat-card green">
            <div className="stat-icon">₹</div>
            <div className="stat-value">
              {stats?.totalFinesAmount ? `${(stats.totalFinesAmount / 1000).toFixed(1)}K` : '0'}
            </div>
            <div className="stat-label">Total Fines (₹)</div>
          </div>
        </div>

        {/* Pending challans CTA */}
        {stats?.pendingChallans > 0 && (
          <div style={{ background: 'rgba(240,165,0,0.08)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 24px', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ color: 'var(--gold)', marginBottom: 4 }}>⚠️ {stats.pendingChallans} Challan{stats.pendingChallans > 1 ? 's' : ''} Awaiting Review</h3>
              <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>Approve or reject intrusion reports to issue challans to vehicle owners.</p>
            </div>
            <button className="btn btn-primary" onClick={() => navigate('/admin/challans')}>Review Now →</button>
          </div>
        )}

        {/* Recent challans */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ fontSize: 18 }}>Recent Challans</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/admin/challans')}>View All</button>
          </div>
          {recentChallans.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No challans yet</h3>
              <p>Use the IoT Simulator to test lane intrusion detection</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Challan No.</th>
                    <th>Vehicle</th>
                    <th>Owner</th>
                    <th>Route</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentChallans.map(c => (
                    <tr key={c._id}>
                      <td style={{ color: 'var(--gold)', fontWeight: 600, fontSize: 12 }}>{c.challanNumber}</td>
                      <td><strong>{c.vehicleNumber}</strong></td>
                      <td>{c.ownerName || c.vehicleOwner?.name || '—'}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-dim)' }}>{c.intrusionLocation?.route}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                        {new Date(c.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td><span className={`badge badge-${c.status}`}>{c.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
