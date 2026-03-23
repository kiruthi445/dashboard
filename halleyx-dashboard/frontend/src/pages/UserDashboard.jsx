import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Responsive, WidthProvider } from 'react-grid-layout/legacy';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import useStore from '../store/useStore';
import useAuthStore from '../store/useAuthStore';
import OrderModal from '../components/OrderModal';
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
  { label: 'Total Spent',  icon: '💳', grad: 'linear-gradient(135deg,#ef4444,#f87171)', key: 'spent' },
];

const PRODUCTS = [
  { name: 'Fiber Internet 300 Mbps', price: 49.99, desc: 'High-speed fiber for home use', icon: '🌐', tag: 'Popular' },
  { name: '5G Unlimited Mobile Plan', price: 29.99, desc: 'Unlimited 5G data plan', icon: '📱', tag: 'Best Value' },
  { name: 'Fiber Internet 1 Gbps', price: 89.99, desc: 'Ultra-fast gigabit fiber', icon: '⚡', tag: 'Fastest' },
  { name: 'Business Internet 500 Mbps', price: 69.99, desc: 'Reliable business connectivity', icon: '🏢', tag: 'Business' },
  { name: 'VoIP Corporate Package', price: 199.99, desc: 'Enterprise voice over IP', icon: '☎️', tag: 'Enterprise' },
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

export default function UserDashboard() {
  const { orders, fetchOrders, deleteOrder, userDashboardWidgets, fetchUserDashboard, dateRange, setDateRange, ordersLoading } = useStore();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [editOrder, setEditOrder] = useState(null);
  const [modalProduct, setModalProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ordersPage, setOrdersPage] = useState(0);
  const ORDERS_PAGE_SIZE = 10;

  useEffect(() => { fetchOrders(); fetchUserDashboard(); }, []);

  const pending    = orders.filter((o) => o.status === 'Pending').length;
  const progress   = orders.filter((o) => o.status === 'In progress').length;
  const completed  = orders.filter((o) => o.status === 'Completed').length;
  const totalSpent = orders.reduce((s, o) => s + (parseFloat(o.totalAmount) || 0), 0);
  const kpiValues  = { total: orders.length, pending, progress, completed, spent: `$${totalSpent.toFixed(2)}` };

  const filteredOrders = (() => {
    let list = orders;
    if (statusFilter !== 'all') list = list.filter((o) => o.status === statusFilter);
    if (orderSearch.trim()) {
      const q = orderSearch.toLowerCase();
      list = list.filter((o) =>
        o.product?.toLowerCase().includes(q) ||
        o.status?.toLowerCase().includes(q) ||
        String(o._id).slice(-6).toLowerCase().includes(q)
      );
    }
    return list;
  })();

  const totalOrderPages = Math.ceil(filteredOrders.length / ORDERS_PAGE_SIZE);
  const pagedOrders = filteredOrders.slice(ordersPage * ORDERS_PAGE_SIZE, (ordersPage + 1) * ORDERS_PAGE_SIZE);

  const layouts = {
    lg: userDashboardWidgets.map((w) => ({ i: w.id, x: w.x ?? 0, y: w.y ?? 0, w: w.w, h: w.h })),
    md: userDashboardWidgets.map((w) => ({ i: w.id, x: Math.min(w.x ?? 0, 7), y: w.y ?? 0, w: Math.min(w.w, 8), h: w.h })),
    sm: userDashboardWidgets.map((w) => ({ i: w.id, x: 0, y: w.y ?? 0, w: Math.min(w.w, 4), h: w.h })),
  };

  return (
    <div style={{ minHeight: '100vh' }} className="page-bg">
      <DbBanner />
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <span className="brand-icon">⬡</span>
          <span>Halleyx</span>
        </div>
        <div className="nav-links">
          {[
            { key: 'dashboard', label: 'Dashboard', icon: '📊' },
            { key: 'products',  label: 'Products',  icon: '📦' },
            { key: 'orders',    label: 'My Orders',  icon: '📋' },
          ].map((t) => (
            <button key={t.key}
              className={activeTab === t.key ? 'nav-link active' : 'nav-link'}
              onClick={() => setActiveTab(t.key)}>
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
              transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'default',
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
                  {k.key === 'spent' ? `$${kpiValues[k.key]}` : kpiValues[k.key]}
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
              <h1>My Dashboard</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="date-select">
                  {DATE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <button className="btn-primary" onClick={() => navigate('/user/configure')}>⚙️ Configure</button>
              </div>
            </div>
            {userDashboardWidgets.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📊</div>
                <p>No charts yet.<br />Click <strong>Configure</strong> to drag and drop bar charts, line charts, and more.</p>
              </div>
            ) : (
              <ResponsiveGridLayout className="layout" layouts={layouts}
                breakpoints={{ lg: 1200, md: 768, sm: 480 }} cols={{ lg: 12, md: 8, sm: 4 }}
                rowHeight={80} isDraggable={false} isResizable={false} margin={[14, 14]}>
                {userDashboardWidgets.map((widget) => (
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

        {/* Products tab */}
        {activeTab === 'products' && (
          <>
            <div className="page-header">
              <h1>Available Products</h1>
              <button className="btn-primary" onClick={() => { setEditOrder(null); setModalProduct(null); setShowModal(true); }}>+ Place Order</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 22 }}>
              {PRODUCTS.map((p) => (
                <div key={p.name} style={{
                  background: '#fff', borderRadius: 18, padding: 26,
                  boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-light)',
                  display: 'flex', flexDirection: 'column', gap: 12,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  position: 'relative', overflow: 'hidden',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
                >
                  <div style={{ position: 'absolute', top: 0, right: 0, width: 120, height: 120, borderRadius: '50%', background: 'var(--primary-light)', opacity: 0.5, transform: 'translate(40px,-40px)' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
                    <div style={{ width: 54, height: 54, borderRadius: 15, background: 'linear-gradient(135deg, var(--primary-light), #e0e7ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, boxShadow: '0 2px 8px rgba(99,102,241,0.15)' }}>{p.icon}</div>
                    <span style={{ fontSize: 10, fontWeight: 800, background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: '#fff', padding: '4px 10px', borderRadius: 20, letterSpacing: 0.5, boxShadow: 'var(--shadow-primary)' }}>{p.tag}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)', lineHeight: 1.3 }}>{p.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>{p.desc}</div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--primary)', letterSpacing: '-1px', lineHeight: 1 }}>
                    ${p.price}<span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>/mo</span>
                  </div>
                  <button className="btn-primary" style={{ width: '100%', marginTop: 4, justifyContent: 'center', padding: '11px' }}
                    onClick={() => { setEditOrder(null); setModalProduct(p.name); setShowModal(true); }}>
                    Order Now →
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* My Orders tab */}
        {activeTab === 'orders' && (
          <>
            <div className="page-header">
              <h1>My Orders</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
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
                  <input type="text" placeholder="Search orders…" value={orderSearch}
                    onChange={(e) => { setOrderSearch(e.target.value); setOrdersPage(0); }}
                    className="search-input" style={{ width: 200 }} />
                </div>
                <button className="btn-primary" onClick={() => { setEditOrder(null); setModalProduct(null); setShowModal(true); }}>+ New Order</button>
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
                <p>No orders yet. Browse products and place your first order.</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <p>No orders match your current filters.</p>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 500 }}>
                  Showing {ordersPage * ORDERS_PAGE_SIZE + 1}–{Math.min((ordersPage + 1) * ORDERS_PAGE_SIZE, filteredOrders.length)} of {filteredOrders.length} order{filteredOrders.length !== 1 ? 's' : ''}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {pagedOrders.map((o) => {
                    const sc = STATUS_COLORS[o.status] || { bg: '#f1f5f9', color: '#475569', dot: '#94a3b8' };
                    return (
                      <div key={o._id} style={{
                        background: '#fff', borderRadius: 14, padding: '16px 22px',
                        boxShadow: 'var(--shadow)', border: '1px solid var(--border-light)',
                        display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
                        transition: 'box-shadow 0.15s, transform 0.15s',
                      }}
                        onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateX(2px)'; }}
                        onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow)'; e.currentTarget.style.transform = ''; }}
                      >
                        <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg, var(--primary-light), #e0e7ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>📦</div>
                        <div style={{ flex: 1, minWidth: 160 }}>
                          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>{o.product}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 2, fontFamily: 'monospace' }}>
                            #{String(o._id).slice(-6).toUpperCase()} · {new Date(o.orderDate).toLocaleDateString()}
                          </div>
                        </div>
                        <div style={{ textAlign: 'center', minWidth: 40 }}>
                          <div style={{ fontSize: 10, color: 'var(--text-faint)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>QTY</div>
                          <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--text)' }}>{o.quantity}</div>
                        </div>
                        <div style={{ textAlign: 'center', minWidth: 80 }}>
                          <div style={{ fontSize: 10, color: 'var(--text-faint)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>TOTAL</div>
                          <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--primary)' }}>${parseFloat(o.totalAmount).toFixed(2)}</div>
                        </div>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 13px', borderRadius: 20, background: sc.bg, color: sc.color, fontSize: 11, fontWeight: 700, border: `1px solid ${sc.dot}22` }}>
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: sc.dot, display: 'inline-block', boxShadow: `0 0 4px ${sc.dot}` }} />
                          {o.status}
                        </span>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {o.status === 'Pending' && (
                            <button className="icon-btn" onClick={() => { setEditOrder(o); setShowModal(true); }} title="Edit">✏️</button>
                          )}
                          {o.status === 'Pending' && (
                            <button className="icon-btn" onClick={() => setDeleteConfirm(o._id)} title="Cancel order" style={{ color: 'var(--danger)' }}>🗑️</button>
                          )}
                        </div>
                      </div>
                    );
                  })}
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

      {showModal && (
        <OrderModal
          onClose={() => { setShowModal(false); setModalProduct(null); }}
          editOrder={editOrder}
          initialProduct={modalProduct}
        />
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>⚠️</div>
            <p style={{ fontWeight: 600 }}>Cancel this order?</p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: -8 }}>This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>No, Keep It</button>
              <button className="btn-danger" onClick={async () => { await deleteOrder(deleteConfirm); setDeleteConfirm(null); }}>Yes, Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
