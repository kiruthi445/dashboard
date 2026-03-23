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
      {/* Animated grid lines */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute', left: `${i * 20}%`, top: 0, bottom: 0,
            width: 1, background: 'rgba(99,102,241,0.06)',
          }} />
        ))}
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute', top: `${i * 20}%`, left: 0, right: 0,
            height: 1, background: 'rgba(99,102,241,0.06)',
          }} />
        ))}
      </div>

      <div className="auth-card">
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 12,
            background: 'linear-gradient(135deg,#6366f1,#06b6d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
            boxShadow: '0 4px 16px rgba(99,102,241,0.4)',
          }}>⬡</div>
          <div>
            <div style={{ fontSize: 19, fontWeight: 800, background: 'linear-gradient(135deg,#818cf8,#67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.4px' }}>Halleyx</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#6366f1', letterSpacing: 2, textTransform: 'uppercase', marginTop: -1 }}>Admin Portal</div>
          </div>
        </div>

        {/* Shield badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 20, padding: '4px 12px', marginBottom: 16, marginTop: 8 }}>
          <span style={{ fontSize: 12 }}>🛡️</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#818cf8', letterSpacing: 0.5 }}>Restricted Access</span>
        </div>

        <h2 className="auth-title" style={{ marginTop: 4 }}>
          {mode === 'login' ? 'Admin Sign In' : 'Create Admin Account'}
        </h2>
        <p className="auth-subtitle">
          {mode === 'login' ? 'Administrators only — unauthorized access is prohibited' : 'Register a new administrator account'}
        </p>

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
                <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', fontSize: 15, opacity: 0.4 }}>👤</span>
                <input type="text" placeholder="Admin Name" value={form.name}
                  onChange={(e) => set('name', e.target.value)} style={{ paddingLeft: 38 }} />
              </div>
            </div>
          )}

          <div className="auth-field">
            <label>Email Address</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', fontSize: 15, opacity: 0.4 }}>✉️</span>
              <input type="email" placeholder="admin@halleyx.com" value={form.email}
                onChange={(e) => set('email', e.target.value)} style={{ paddingLeft: 38 }} />
            </div>
          </div>

          <div className="auth-field">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', fontSize: 15, opacity: 0.4 }}>🔒</span>
              <input type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password}
                onChange={(e) => set('password', e.target.value)}
                style={{ paddingLeft: 38, paddingRight: 42 }} />
              <button type="button" onClick={() => setShowPass(p => !p)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: '#64748b', padding: 2 }}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div className="auth-field">
              <label>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', fontSize: 15, opacity: 0.4 }}>🔒</span>
                <input type="password" placeholder="••••••••" value={form.confirmPassword}
                  onChange={(e) => set('confirmPassword', e.target.value)} style={{ paddingLeft: 38 }} />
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
              <>
                <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                Please wait…
              </>
            ) : mode === 'login' ? '🛡️ Admin Sign In' : 'Create Admin Account →'}
          </button>
        </form>

        <div className="auth-footer">
          <span style={{ fontSize: 13, color: '#475569' }}>Not an admin? </span>
          <a href="/login" className="auth-link"> Customer Login →</a>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
