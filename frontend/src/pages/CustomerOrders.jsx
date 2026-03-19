import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import useAuthStore from '../store/useAuthStore';
import OrderModal from '../components/OrderModal';
import DbBanner from '../components/DbBanner';

const STATUS_COLORS = {
  Pending:      { bg: '#fff7ed', color: '#c2410c', dot: '#f97316' },
  'In progress':{ bg: '#eff6ff', color: '#1d4ed8', dot: '#3b82f6' },
  Completed:    { bg: '#f0fdf4', color: '#15803d', dot: '#22c55e' },
};

export default function CustomerOrders() {
  const navigate = useNavigate();
  const { orders, fetchOrders, deleteOrder, ordersLoading } = useStore();
  const { user, logout } = useAuthStore();
  const [showModal, setShowModal] = useState(false);
  const [editOrder, setEditOrder] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchOrders(); }, []);

  const filtered = search.trim()
    ? orders.filter((o) => {
        const q = search.toLowerCase();
        return o.firstName?.toLowerCase().includes(q) || o.lastName?.toLowerCase().includes(q) ||
          o.email?.toLowerCase().includes(q) || o.product?.toLowerCase().includes(q) ||
          o.status?.toLowerCase().includes(q) || o.createdBy?.toLowerCase().includes(q) ||
          String(o._id).slice(-6).toLowerCase().includes(q);
      })
    : orders;

  return (
    <div style={{ minHeight: '100vh' }} className="page-bg">
      <DbBanner />
      <nav className="navbar">
        <div className="nav-brand">
          <span className="brand-icon">⬡</span>
          <span>Halleyx</span>
          <span style={{ fontSize: 11, fontWeight: 600, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginLeft: 2 }}>ADMIN</span>
        </div>
        <div className="nav-links">
          <button className="nav-link" onClick={() => navigate('/admin/dashboard')}>📊 Dashboard</button>
          <button className="nav-link active">📋 All Orders</button>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg)', borderRadius: 20, padding: '5px 12px', border: '1px solid var(--border)' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{user?.name}</span>
          </div>
          <button className="btn-secondary" style={{ padding: '6px 14px', fontSize: 13 }} onClick={logout}>Logout</button>
        </div>
      </nav>
      <div className="page">
      <div className="page-header">
        <div>
          <h1>Customer Orders</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
            {orders.length} total order{orders.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14 }}>🔍</span>
            <input type="text" placeholder="Search orders…" value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: '8px 12px 8px 32px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 13, outline: 'none', width: 240, background: '#fff', fontFamily: 'inherit', transition: 'border-color 0.15s' }}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
          <button className="btn-primary" onClick={() => { setEditOrder(null); setShowModal(true); }}>
            + Create Order
          </button>
        </div>
      </div>

      {ordersLoading ? (
        <div className="loading-state">
          <div className="spinner" />
          <span>Loading orders…</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>No orders yet. Click <strong>Create Order</strong> to get started.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <p>No orders match "<strong>{search}</strong>"</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                {['Order ID','Customer','Email','Product','Qty','Unit Price','Total','Status','Created By','Date','Actions'].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => {
                const sc = STATUS_COLORS[o.status] || { bg: '#f1f5f9', color: '#475569', dot: '#94a3b8' };
                return (
                  <tr key={o._id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--primary)', fontSize: 12, background: 'var(--primary-light)', padding: '2px 7px', borderRadius: 6 }}>
                        #{String(o._id).slice(-6).toUpperCase()}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{o.firstName} {o.lastName}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{o.email}</td>
                    <td>{o.product}</td>
                    <td style={{ textAlign: 'center', fontWeight: 600 }}>{o.quantity}</td>
                    <td>${parseFloat(o.unitPrice || 0).toFixed(2)}</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary)' }}>${parseFloat(o.totalAmount || 0).toFixed(2)}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 20, background: sc.bg, color: sc.color, fontSize: 11, fontWeight: 700 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: sc.dot, display: 'inline-block' }} />
                        {o.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{o.createdBy}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(o.orderDate).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="icon-btn" onClick={() => { setEditOrder(o); setShowModal(true); }} title="Edit">✏️</button>
                        <button className="icon-btn" onClick={() => setDeleteConfirm(o._id)} title="Delete" style={{ color: 'var(--danger)' }}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showModal && <OrderModal onClose={() => setShowModal(false)} editOrder={editOrder} />}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🗑️</div>
            <p style={{ fontWeight: 600 }}>Delete this order?</p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: -8 }}>This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={async () => { await deleteOrder(deleteConfirm); setDeleteConfirm(null); }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
