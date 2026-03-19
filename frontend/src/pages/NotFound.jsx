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
      background: 'linear-gradient(145deg, #eef2ff 0%, #f0f4ff 40%, #e0f2fe 100%)',
      padding: 24, flexDirection: 'column',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background blobs */}
      <div style={{ position: 'absolute', top: -100, left: -100, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.10) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -100, right: -100, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{
        background: 'rgba(255,255,255,0.97)', borderRadius: 24, padding: '56px 52px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.12), 0 0 0 1px rgba(255,255,255,0.8)',
        textAlign: 'center', maxWidth: 440, width: '100%',
        position: 'relative', zIndex: 1,
        animation: 'cardIn 0.35s cubic-bezier(0.34,1.56,0.64,1)',
      }}>
        <div style={{
          fontSize: 80, fontWeight: 900, letterSpacing: '-6px',
          background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          lineHeight: 1, marginBottom: 12,
        }}>404</div>
        <div style={{ width: 48, height: 3, background: 'linear-gradient(90deg, #6366f1, #06b6d4)', borderRadius: 2, margin: '0 auto 20px' }} />
        <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 10, letterSpacing: '-0.3px' }}>
          Page not found
        </div>
        <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.7, marginBottom: 32 }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <button className="btn-primary" style={{ padding: '12px 32px', fontSize: 14, justifyContent: 'center' }}
          onClick={() => navigate(home)}>
          ← Back to Dashboard
        </button>
      </div>
      <style>{`
        @keyframes cardIn {
          from { transform: translateY(24px) scale(0.96); opacity: 0; }
          to   { transform: translateY(0) scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
