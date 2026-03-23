import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import useAuthStore from '../store/useAuthStore';
import OrderModal from '../components/OrderModal';
import { Responsive, WidthProvider } from 'react-grid-layout/legacy';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import ChartWidget from '../components/widgets/ChartWidget';
import PieWidget from '../components/widgets/PieWidget';
import KpiWidget from '../components/widgets/KpiWidget';
import TableWidget from '../components/widgets/TableWidget';

import DbBanner from '../components/DbBanner';

const ResponsiveGridLayout = WidthProvider(Responsive);

const DATE_OPTIONS = [
  { label: 'All time',     value: 'all' },
  { label: 'Today',        value: 'today' },
  { label: 'Last 7 Days',  value: 'last7' },
  { label: 'Last 30 Days', value: 'last30' },
  { label: 'Last 90 Days', value: 'last90' },
];

const STATUS_COLORS = {
  Pending:      { bg: '#fff7ed', color: '#c2410c', dot: '#f97316' },
  'In progress':{ bg: '#eff6ff', color: '#1d4ed8', dot: '#3b82f6' },
  Completed:    { bg: '#f0fdf4', color: '#15803d', dot: '#22c55e' },
};

const KPI_CONFIG = [
  { label: 'Total Orders', icon: '📦', grad: 'linear-gradient(135deg,#6366f1,#818cf8)', key: 'total' },
  { label: 'Pending',      icon: '⏳', grad: 'linear-gradient(135deg,#f59e0b,#fbbf24)', key: 'pending' },
  { label: 'In Progress',  icon: '🔄', grad: 'linear-gradient(135deg,#3b82f6,#60a5fa)', key: 'progress' },
  { label: 'Completed',    icon: '✅', grad: 'linear-gradient(135deg,#10b981,#34d399)', key: 'completed' },
  { label: 'Revenue',      icon: '💰', grad: 'linear-gradient(135deg,#ef4444,#f87171)', key: 'revenue' },
];

const TYPE_LABEL = {
  bar: 'Bar Chart', line: 'Line Chart', area: 'Area Chart',
  scatter: 'Scatter Plot', pie: 'Pie Chart', kpi: 'KPI', table: 'Table',
};
const TYPE_ICON = {
  bar: '📊', line: '📈', area: '🏔️', scatter: '✦', pie: '🥧', kpi: '🎯', table: '🗂️',
};

function renderWidget(widget, orders) {
  const props = { config: widget.config || {}, orders };
  switch (widget.type) {
    case 'bar': case 'line': case 'area': case 'scatter': return <ChartWidget {...props} />;
    case 'pie':   return <PieWidget {...props} />;
    case 'kpi':   return <KpiWidget {...props} />;
    case 'table': return <TableWidget {...props} />;
    default: return null;
  }
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { dashboardWidgets, fetchDashboard, orders, fetchOrders, dateRange, setDateRange, deleteOrder, ordersLoading, patchOrderStatus } = useStore();
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [editOrder, setEditOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ordersPage, setOrdersPage] = useState(0);
  const ORDERS_PAGE_SIZE = 15;
  const [updatingStatus, setUpdatingStatus] = useState(null); // order id being updated

  useEffect(() => { fetchDashboard(); fetchOrders(); }, []);

  const total     = orders.length;
  const pending   = orders.filter((o) => o.status === 'Pending').length;
  const progress  = orders.filter((o) => o.status === 'In progress').length;
  const completed = orders.filter((o) => o.status === 'Completed').length;
  const revenue   = orders.reduce((s, o) => s + (parseFloat(o.totalAmount) || 0), 0);

  const kpiValues = { total, pending, progress, completed, revenue: `$${revenue.toFixed(2)}` };

  const filtered = (() => {
    let list = orders;
    if (statusFilter !== 'all') list = list.filter((o) => o.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((o) =>
        o.firstName?.toLowerCase().includes(q) || o.lastName?.toLowerCase().includes(q) ||
        o.email?.toLowerCase().includes(q) || o.product?.toLowerCase().includes(q) ||
        o.status?.toLowerCase().includes(q) || String(o._id).slice(-6).toLowerCase().includes(q)
      );
    }
    return list;
  })();

  const totalOrderPages = Math.ceil(filtered.length / ORDERS_PAGE_SIZE);
  const pagedOrders = filtered.slice(ordersPage * ORDERS_PAGE_SIZE, (ordersPage + 1) * ORDERS_PAGE_SIZE);

  const layouts = {
    lg: dashboardWidgets.map((w) => ({ i: w.id, x: w.x ?? 0, y: w.y ?? 0, w: w.w, h: w.h })),
    md: dashboardWidgets.map((w) => ({ i: w.id, x: Math.min(w.x ?? 0, 7), y: w.y ?? 0, w: Math.min(w.w, 8), h: w.h })),
    sm: dashboardWidgets.map((w) => ({ i: w.id, x: 0, y: w.y ?? 0, w: Math.min(w.w, 4), h: w.h })),
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }} className="page-bg">
      <DbBanner />
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <span className="brand-icon">⬡</span>
          <span>Halleyx</span>
          <span style={{ fontSize: 10, fontWeight: 700, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginLeft: 2, letterSpacing: 1.5, textTransform: 'uppercase' }}>ADMIN</span>
        </div>
        <div className="nav-links">
          {[
            { key: 'dashboard', label: 'Dashboard', icon: '📊' },
            { key: 'orders',    label: 'All Orders', icon: '📋' },
          ].map((t) => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={activeTab === t.key ? 'nav-link active' : 'nav-link'}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--primary-light)', borderRadius: 24, padding: '5px 14px 5px 6px', border: '1.5px solid rgba(99,102,241,0.2)' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 800, boxShadow: '0 2px 6px rgba(99,102,241,0.4)' }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)' }}>{user?.name}</span>
          </div>
          <button className="btn-secondary" style={{ padding: '6px 14px', fontSize: 13 }} onClick={logout}>Logout</button>
        </div>
      </nav>

      <div className="page">
        {/* KPI strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 16, marginBottom: 32 }}>
          {KPI_CONFIG.map((k) => (
            <div key={k.label} style={{
              background: '#fff', borderRadius: 16, padding: '20px 22px',
              boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-light)',
              display: 'flex', alignItems: 'center', gap: 16,
              transition: 'transform 0.2s, box-shadow 0.2s',
              position: 'relative', overflow: 'hidden',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
            >
              <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: k.grad, opacity: 0.08 }} />
              <div style={{ width: 48, height: 48, borderRadius: 14, background: k.grad, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
                {k.icon}
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--text)', letterSpacing: '-0.8px', lineHeight: 1.1 }}>
                  {k.key === 'revenue' ? `$${kpiValues[k.key]}` : kpiValues[k.key]}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{k.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Dashboard tab */}
        {activeTab === 'dashboard' && (
          <>
            <div className="page-header">
              <h1>Dashboard</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="date-select">
                  {DATE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <button className="btn-primary" onClick={() => navigate('/admin/configure')}>⚙️ Configure</button>
              </div>
            </div>
            {dashboardWidgets.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📊</div>
                <p>No widgets yet. Click <strong>Configure</strong> to build your dashboard.</p>
              </div>
            ) : (
              <ResponsiveGridLayout className="layout" layouts={layouts}
                breakpoints={{ lg: 1200, md: 768, sm: 480 }} cols={{ lg: 12, md: 8, sm: 4 }}
                rowHeight={80} isDraggable={false} isResizable={false} margin={[14, 14]}>
                {dashboardWidgets.map((widget) => (
                  <div key={widget.id} className="grid-widget">
                    <div className="widget-header-view">
                      <span style={{ fontSize: 13, marginRight: 6, opacity: 0.85 }}>{TYPE_ICON[widget.type]}</span>
                      <span className="widget-title">{widget.title || TYPE_LABEL[widget.type] || 'Untitled'}</span>
                      <span style={{
                        fontSize: 9, fontWeight: 700, letterSpacing: 0.6,
                        background: 'rgba(255,255,255,0.18)', color: 'rgba(255,255,255,0.85)',
                        padding: '2px 8px', borderRadius: 20, textTransform: 'uppercase',
                        flexShrink: 0, marginLeft: 6,
                      }}>{TYPE_LABEL[widget.type]}</span>
                    </div>
                    <div className="widget-body">{renderWidget(widget, orders)}</div>
                  </div>
                ))}
              </ResponsiveGridLayout>
            )}
          </>
        )}

        {/* All Orders tab */}
        {activeTab === 'orders' && (
          <>
            <div className="page-header">
              <h1>All Orders</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="date-select">
                  {DATE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[
                    { label: 'All',         value: 'all' },
                    { label: 'Pending',     value: 'Pending' },
                    { label: 'In Progress', value: 'In progress' },
                    { label: 'Completed',   value: 'Completed' },
                  ].map((f) => (
                    <button key={f.value}
                      onClick={() => { setStatusFilter(f.value); setOrdersPage(0); }}
                      className={`filter-pill${statusFilter === f.value ? ' active' : ''}`}>
                      {f.label}
                      {f.value !== 'all' && (
                        <span style={{ fontSize: 10, opacity: 0.7, background: statusFilter === f.value ? 'rgba(99,102,241,0.15)' : 'var(--surface3)', padding: '1px 6px', borderRadius: 10 }}>
                          {orders.filter((o) => o.status === f.value).length}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14, pointerEvents: 'none' }}>🔍</span>
                  <input type="text" placeholder="Search orders…" value={search}
                    onChange={(e) => { setSearch(e.target.value); setOrdersPage(0); }}
                    className="search-input" style={{ width: 220 }} />
                </div>
                <button className="btn-primary" onClick={() => { setEditOrder(null); setShowModal(true); }}>+ Create Order</button>
              </div>
            </div>
            {ordersLoading ? (
              <div className="loading-state">
                <div className="spinner" />
                <span>Loading orders…</span>
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">📋</div><p>No orders match your current filters.</p></div>
            ) : (
              <>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 500 }}>
                  Showing {ordersPage * ORDERS_PAGE_SIZE + 1}–{Math.min((ordersPage + 1) * ORDERS_PAGE_SIZE, filtered.length)} of {filtered.length} order{filtered.length !== 1 ? 's' : ''}
                </div>
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>{['Order ID','Customer','Email','Product','Qty','Unit Price','Total','Status','Created By','Date','Actions'].map((h) => <th key={h}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {pagedOrders.map((o) => {
                        const sc = STATUS_COLORS[o.status] || { bg: '#f1f5f9', color: '#475569', dot: '#94a3b8' };
                        return (
                          <tr key={o._id}>
                            <td><span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--primary)', fontSize: 12 }}>#{String(o._id).slice(-6).toUpperCase()}</span></td>
                            <td style={{ fontWeight: 600 }}>{o.firstName} {o.lastName}</td>
                            <td style={{ color: 'var(--text-muted)' }}>{o.email}</td>
                            <td>{o.product}</td>
                            <td style={{ textAlign: 'center' }}>{o.quantity}</td>
                            <td>${parseFloat(o.unitPrice || 0).toFixed(2)}</td>
                            <td style={{ fontWeight: 700 }}>${parseFloat(o.totalAmount || 0).toFixed(2)}</td>
                            <td>
                              <select
                                value={o.status}
                                disabled={updatingStatus === o._id}
                                onChange={async (e) => {
                                  setUpdatingStatus(o._id);
                                  try { await patchOrderStatus(o._id, e.target.value); }
                                  finally { setUpdatingStatus(null); }
                                }}
                                style={{
                                  padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                                  border: '1.5px solid',
                                  cursor: updatingStatus === o._id ? 'wait' : 'pointer',
                                  outline: 'none', fontFamily: 'inherit',
                                  background: sc.bg, color: sc.color, borderColor: sc.dot,
                                  opacity: updatingStatus === o._id ? 0.6 : 1,
                                  appearance: 'none', WebkitAppearance: 'none',
                                  paddingRight: 20,
                                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%2364748b'/%3E%3C/svg%3E")`,
                                  backgroundRepeat: 'no-repeat',
                                  backgroundPosition: 'right 6px center',
                                }}>
                                <option value="Pending">Pending</option>
                                <option value="In progress">In progress</option>
                                <option value="Completed">Completed</option>
                              </select>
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
                {totalOrderPages > 1 && (
                  <div className="pagination">
                    <button className="page-btn" disabled={ordersPage === 0} onClick={() => setOrdersPage(p => p - 1)}>← Prev</button>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600, minWidth: 90, textAlign: 'center' }}>
                      Page {ordersPage + 1} of {totalOrderPages}
                    </span>
                    <button className="page-btn" disabled={ordersPage >= totalOrderPages - 1} onClick={() => setOrdersPage(p => p + 1)}>Next →</button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      {showModal && <OrderModal onClose={() => setShowModal(false)} editOrder={editOrder} />}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🗑️</div>
            <p style={{ fontWeight: 600 }}>Delete this order permanently?</p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: -8 }}>This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={async () => { await deleteOrder(deleteConfirm); setDeleteConfirm(null); }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
