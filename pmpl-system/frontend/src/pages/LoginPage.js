import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-circle">🚌</div>
          <h1>PMPL</h1>
          <p>Route Monitoring System</p>
        </div>

        <h2 style={{ fontSize: 20, marginBottom: 6, color: 'var(--text)' }}>Sign In</h2>
        <p style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 24 }}>
          Access your portal — Admin (Police Officer) or Vehicle Owner
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15 }} disabled={loading}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Signing in...</> : '→ Sign In'}
          </button>
        </form>

        <div className="divider">or</div>

        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-dim)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--gold)', textDecoration: 'none', fontWeight: 600 }}>
            Register here
          </Link>
        </p>

        {/* Demo credentials hint */}
        <div style={{ marginTop: 24, padding: 14, background: 'rgba(240,165,0,0.06)', border: '1px solid var(--border)', borderRadius: 8 }}>
          <p style={{ fontSize: 11, color: 'var(--text-dim)', textAlign: 'center', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Demo Accounts</p>
          <div style={{ fontSize: 12, color: 'var(--text-dim)', lineHeight: 1.8 }}>
            <div>🛡️ <strong style={{ color: 'var(--gold)' }}>Admin:</strong> admin@pmpl.com / Admin@123</div>
            <div>🚗 <strong style={{ color: 'var(--gold)' }}>User:</strong> user@pmpl.com / User@123</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
