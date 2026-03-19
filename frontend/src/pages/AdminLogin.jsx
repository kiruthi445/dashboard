import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { loginAsAdmin, registerAdmin } = useAuthStore();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Email and password are required'); return; }
    if (mode === 'register') {
      if (!form.name) { setError('Full name is required'); return; }
      if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
      if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    }
    setLoading(true);
    try {
      if (mode === 'login') await loginAsAdmin(form.email, form.password);
      else await registerAdmin(form.name, form.email, form.password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page auth-page--admin">
      <div className="auth-card">
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>⬡</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, background: 'linear-gradient(135deg,#818cf8,#67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.3px' }}>Halleyx</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#6366f1', letterSpacing: 1.5, textTransform: 'uppercase', marginTop: -2 }}>Admin Portal</div>
          </div>
        </div>

        <h2 className="auth-title" style={{ marginTop: 12 }}>
          {mode === 'login' ? 'Admin Sign In' : 'Create Admin Account'}
        </h2>
        <p className="auth-subtitle">
          {mode === 'login' ? 'Restricted access — administrators only' : 'Register a new administrator account'}
        </p>

        {/* Tabs */}
        <div className="auth-tabs">
          <button className={mode === 'login' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => { setMode('login'); setError(''); }}>Sign In</button>
          <button className={mode === 'register' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => { setMode('register'); setError(''); }}>Register</button>
        </div>

        <form onSubmit={submit} className="auth-form">
          {mode === 'register' && (
            <div className="auth-field">
              <label>Full Name</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15 }}>👤</span>
                <input type="text" placeholder="Admin Name" value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  style={{ paddingLeft: 36 }} />
              </div>
            </div>
          )}

          <div className="auth-field">
            <label>Email Address</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15 }}>✉️</span>
              <input type="email" placeholder="admin@halleyx.com" value={form.email}
                onChange={(e) => set('email', e.target.value)}
                style={{ paddingLeft: 36 }} />
            </div>
          </div>

          <div className="auth-field">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15 }}>🔒</span>
              <input type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password}
                onChange={(e) => set('password', e.target.value)}
                style={{ paddingLeft: 36, paddingRight: 40 }} />
              <button type="button" onClick={() => setShowPass(p => !p)}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: '#94a3b8' }}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div className="auth-field">
              <label>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15 }}>🔒</span>
                <input type="password" placeholder="••••••••" value={form.confirmPassword}
                  onChange={(e) => set('confirmPassword', e.target.value)}
                  style={{ paddingLeft: 36 }} />
              </div>
            </div>
          )}

          {error && (
            <div className="auth-error" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>⚠️</span> {error}
            </div>
          )}

          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                Please wait…
              </span>
            ) : mode === 'login' ? '🛡️ Admin Sign In' : '→ Create Admin Account'}
          </button>
        </form>

        <div className="auth-footer">
          <span style={{ fontSize: 13, color: '#64748b' }}>Not an admin? </span>
          <a href="/login" className="auth-link"> Customer Login →</a>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
