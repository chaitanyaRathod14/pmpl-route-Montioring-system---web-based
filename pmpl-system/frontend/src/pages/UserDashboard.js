import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const UserDashboard = () => {
  const { user } = useAuth();
  const { userNotifications } = useSocket();
  const navigate = useNavigate();
  const [challans, setChallans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`${API}/challans`);
        setChallans(res.data.challans);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [userNotifications]); // refetch when new notifications arrive

  const total = challans.length;
  const approved = challans.filter(c => c.status === 'approved').length;
  const paid = challans.filter(c => c.status === 'paid').length;
  const totalFine = challans
    .filter(c => c.status === 'approved' || c.status === 'paid')
    .reduce((sum, c) => sum + (c.fineAmount || 0), 0);
  const unpaid = challans.filter(c => c.status === 'approved');

  return (
    <>
      <div className="page-header">
        <div>
          <h1>My Portal</h1>
          <p>Welcome, {user?.name} — Vehicle: {user?.vehicleNumber}</p>
        </div>
      </div>

      <div className="page-body">
        {/* New notification alerts */}
        {userNotifications.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            {userNotifications.map(n => (
              <div key={n.id} style={{
                background: 'rgba(231,76,60,0.08)', border: '1px solid rgba(231,76,60,0.35)',
                borderRadius: 10, padding: '16px 20px', marginBottom: 10,
                display: 'flex', alignItems: 'center', gap: 14,
              }}>
                <span style={{ fontSize: 24 }}>⚠️</span>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--red)', fontSize: 14 }}>New Challan Issued!</div>
                  <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{n.message}</div>
                </div>
                <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }} onClick={() => navigate('/user/challans')}>
                  View Challan
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          <div className="stat-card gold">
            <div className="stat-icon">📋</div>
            <div className="stat-value">{total}</div>
            <div className="stat-label">Total Challans</div>
          </div>
          <div className="stat-card red">
            <div className="stat-icon">⚠️</div>
            <div className="stat-value">{approved}</div>
            <div className="stat-label">Unpaid</div>
          </div>
          <div className="stat-card green">
            <div className="stat-icon">✅</div>
            <div className="stat-value">{paid}</div>
            <div className="stat-label">Paid</div>
          </div>
          <div className="stat-card red">
            <div className="stat-icon">₹</div>
            <div className="stat-value">{totalFine > 0 ? `${(totalFine / 1000).toFixed(1)}K` : '0'}</div>
            <div className="stat-label">Total Fines (₹)</div>
          </div>
        </div>

        {/* Unpaid challans warning */}
        {unpaid.length > 0 && (
          <div style={{
            background: 'rgba(231,76,60,0.08)', border: '1px solid rgba(231,76,60,0.35)',
            borderRadius: 12, padding: '20px 24px', marginBottom: 24,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <h3 style={{ color: 'var(--red)', marginBottom: 4 }}>
                ⚠️ {unpaid.length} Unpaid Challan{unpaid.length > 1 ? 's' : ''}
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                Total outstanding: <strong style={{ color: 'var(--red)' }}>
                  ₹{unpaid.reduce((s, c) => s + (c.fineAmount || 0), 0).toLocaleString('en-IN')}
                </strong> — Pay within 30 days to avoid penalties.
              </p>
            </div>
            <button className="btn btn-danger" onClick={() => navigate('/user/challans')}>Pay Now →</button>
          </div>
        )}

        {/* Vehicle info card */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
          <div className="card card-gold">
            <h3 style={{ fontSize: 16, color: 'var(--gold)', marginBottom: 16 }}>🚗 My Vehicle</h3>
            <div className="detail-row"><span className="dl">Vehicle No.</span><span className="dv" style={{ color: 'var(--gold)', fontWeight: 700 }}>{user?.vehicleNumber || '—'}</span></div>
            <div className="detail-row"><span className="dl">Owner Name</span><span className="dv">{user?.name}</span></div>
            <div className="detail-row"><span className="dl">Email</span><span className="dv">{user?.email}</span></div>
            <div className="detail-row"><span className="dl">Phone</span><span className="dv">{user?.phoneNumber || '—'}</span></div>
            <div className="detail-row"><span className="dl">License No.</span><span className="dv">{user?.licenseNumber || '—'}</span></div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 16, marginBottom: 16 }}>ℹ️ About PMPL Bus Lanes</h3>
            <p style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.7 }}>
              PMPL (Pune Mahanagar Parivahan Mahamandal Ltd.) bus lanes are designated
              for public buses only. Private vehicles are prohibited from entering these lanes.
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.7, marginTop: 12 }}>
              Violations are detected by IoT sensors and monitored by traffic officers. 
              A fine of <strong style={{ color: 'var(--gold)' }}>₹1,000</strong> is imposed per violation.
            </p>
          </div>
        </div>

        {/* Recent challans */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ fontSize: 18 }}>Recent Challans</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/user/challans')}>View All</button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 30 }}><div className="spinner" style={{ width: 28, height: 28, margin: 'auto' }} /></div>
          ) : challans.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🎉</div>
              <h3>No challans issued</h3>
              <p>Your vehicle has no violations. Keep following traffic rules!</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Challan No.</th>
                    <th>Date</th>
                    <th>Location</th>
                    <th>Violation</th>
                    <th>Fine (₹)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {challans.slice(0, 5).map(c => (
                    <tr key={c._id}>
                      <td style={{ color: 'var(--gold)', fontWeight: 600, fontSize: 12 }}>{c.challanNumber}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>
                        {new Date(c.intrusionTime).toLocaleDateString('en-IN')}
                      </td>
                      <td style={{ fontSize: 12 }}>{c.intrusionLocation?.route}</td>
                      <td style={{ fontSize: 12 }}>{c.violationType}</td>
                      <td style={{ color: 'var(--red)', fontWeight: 700 }}>₹{c.fineAmount?.toLocaleString('en-IN')}</td>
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

export default UserDashboard;
