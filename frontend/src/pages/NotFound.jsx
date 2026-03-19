import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';

export default function NotFound() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const home = user
    ? user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'
    : '/login';

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #eef2ff 0%, #f1f5f9 50%, #e0f2fe 100%)',
      padding: 24, flexDirection: 'column', gap: 0,
    }}>
      <div style={{
        background: '#fff', borderRadius: 20, padding: '52px 48px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.10)', textAlign: 'center',
        maxWidth: 420, width: '100%',
        animation: 'slideUp 0.3s ease',
      }}>
        <div style={{
          fontSize: 72, fontWeight: 900, letterSpacing: '-4px',
          background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          lineHeight: 1, marginBottom: 8,
        }}>404</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>
          Page not found
        </div>
        <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, marginBottom: 28 }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <button className="btn-primary" style={{ padding: '11px 28px', fontSize: 14 }}
          onClick={() => navigate(home)}>
          ← Back to Dashboard
        </button>
      </div>
      <style>{`@keyframes slideUp { from { transform: translateY(16px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>
    </div>
  );
}
