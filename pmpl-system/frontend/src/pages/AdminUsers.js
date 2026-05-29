import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const vehicleTypeEmoji = { car: '🚗', bike: '🏍️', auto: '🛺', truck: '🚛', other: '🚙' };

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`${API}/admin/users`);
        setUsers(res.data.users);
      } catch {
        toast.error('Failed to load users');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.vehicleNumber || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Registered Users</h1>
          <p>All vehicle owners registered in the PMPL system</p>
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
          Total: <strong style={{ color: 'var(--gold)' }}>{users.length}</strong> users
        </div>
      </div>

      <div className="page-body">
        <div className="card">
          <div style={{ marginBottom: 20 }}>
            <input
              className="form-input"
              placeholder="🔍 Search by name, email or vehicle number..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ maxWidth: 400 }}
            />
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ width: 32, height: 32, margin: 'auto' }} /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <h3>No users found</h3>
              <p>{search ? 'Try a different search term' : 'No vehicle owners registered yet'}</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Vehicle</th>
                    <th>Type</th>
                    <th>Phone</th>
                    <th>License</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u, i) => (
                    <tr key={u._id}>
                      <td style={{ color: 'var(--text-dim)', fontSize: 12 }}>{i + 1}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{
                            width: 32, height: 32,
                            background: 'var(--gold)',
                            borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'var(--navy)', fontWeight: 700, fontSize: 13, flexShrink: 0,
                          }}>{u.name[0]?.toUpperCase()}</div>
                          <span style={{ fontWeight: 600 }}>{u.name}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: 13 }}>{u.email}</td>
                      <td>
                        <span style={{ fontFamily: 'monospace', background: 'rgba(240,165,0,0.1)', color: 'var(--gold)', padding: '2px 8px', borderRadius: 4, fontSize: 13, fontWeight: 600 }}>
                          {u.vehicleNumber || '—'}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: 14 }}>{vehicleTypeEmoji[u.vehicleType] || '🚙'}</span>
                        <span style={{ fontSize: 12, color: 'var(--text-dim)', marginLeft: 4, textTransform: 'capitalize' }}>{u.vehicleType || '—'}</span>
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--text-dim)' }}>{u.phoneNumber || '—'}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-dim)' }}>{u.licenseNumber || '—'}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>
                        {new Date(u.createdAt).toLocaleDateString('en-IN')}
                      </td>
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

export default AdminUsers;
