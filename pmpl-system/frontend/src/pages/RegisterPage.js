import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    vehicleNumber: '', vehicleType: 'car', phoneNumber: '', licenseNumber: '', address: '',
    badgeNumber: '', department: '', designation: '',
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Please fill all required fields');
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    if (role === 'user' && !form.vehicleNumber) return toast.error('Vehicle number is required');
    if (role === 'admin' && !form.badgeNumber) return toast.error('Badge number is required');

    setLoading(true);
    try {
      const user = await register({ ...form, role });
      toast.success('Registration successful!');
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div className="auth-logo">
          <div className="logo-circle">🚌</div>
          <h1>PMPL</h1>
          <p>Route Monitoring System</p>
        </div>

        <h2 style={{ fontSize: 20, marginBottom: 6, color: 'var(--text)' }}>Create Account</h2>
        <p style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 20 }}>Register as an officer or vehicle owner</p>

        {/* Role tabs */}
        <div className="auth-tabs" style={{ marginBottom: 24 }}>
          <button className={`auth-tab ${role === 'user' ? 'active' : ''}`} onClick={() => setRole('user')}>
            🚗 Vehicle Owner
          </button>
          <button className={`auth-tab ${role === 'admin' ? 'active' : ''}`} onClick={() => setRole('admin')}>
            🛡️ Police Officer
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Common fields */}
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" placeholder="John Doe" value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input className="form-input" type="password" placeholder="Min 6 characters" value={form.password} onChange={e => set('password', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input className="form-input" type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} />
            </div>
          </div>

          {/* User-specific fields */}
          {role === 'user' && (
            <>
              <div style={{ padding: '12px 14px', background: 'rgba(240,165,0,0.05)', border: '1px solid var(--border)', borderRadius: 8, marginBottom: 16, fontSize: 12, color: 'var(--text-dim)' }}>
                🚗 Vehicle Owner — Enter your vehicle details below
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Vehicle Number *</label>
                  <input className="form-input" placeholder="MH12AB1234" value={form.vehicleNumber} onChange={e => set('vehicleNumber', e.target.value.toUpperCase())} />
                </div>
                <div className="form-group">
                  <label className="form-label">Vehicle Type</label>
                  <select className="form-select" value={form.vehicleType} onChange={e => set('vehicleType', e.target.value)}>
                    <option value="car">Car</option>
                    <option value="bike">Bike</option>
                    <option value="auto">Auto-Rickshaw</option>
                    <option value="truck">Truck</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input className="form-input" placeholder="9876543210" value={form.phoneNumber} onChange={e => set('phoneNumber', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">License Number</label>
                  <input className="form-input" placeholder="MH-12-20XX-XXXXXX" value={form.licenseNumber} onChange={e => set('licenseNumber', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <input className="form-input" placeholder="123, Pune, Maharashtra" value={form.address} onChange={e => set('address', e.target.value)} />
              </div>
            </>
          )}

          {/* Admin-specific fields */}
          {role === 'admin' && (
            <>
              <div style={{ padding: '12px 14px', background: 'rgba(41,128,185,0.05)', border: '1px solid rgba(41,128,185,0.25)', borderRadius: 8, marginBottom: 16, fontSize: 12, color: 'var(--text-dim)' }}>
                🛡️ Police Officer — Enter your department details below
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Badge Number *</label>
                  <input className="form-input" placeholder="PNP-2024-001" value={form.badgeNumber} onChange={e => set('badgeNumber', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Designation</label>
                  <input className="form-input" placeholder="Traffic Inspector" value={form.designation} onChange={e => set('designation', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <input className="form-input" placeholder="Pune Traffic Police" value={form.department} onChange={e => set('department', e.target.value)} />
              </div>
            </>
          )}

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 4 }} disabled={loading}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Registering...</> : '→ Create Account'}
          </button>
        </form>

        <div className="divider">or</div>
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-dim)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--gold)', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
