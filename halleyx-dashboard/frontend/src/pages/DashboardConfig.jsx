import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Responsive, WidthProvider } from 'react-grid-layout/legacy';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import useStore from '../store/useStore';
import ChartWidget from '../components/widgets/ChartWidget';
import PieWidget from '../components/widgets/PieWidget';
import KpiWidget from '../components/widgets/KpiWidget';
import TableWidget from '../components/widgets/TableWidget';
import KpiPanel from '../components/panels/KpiPanel';
import ChartPanel from '../components/panels/ChartPanel';
import PiePanel from '../components/panels/PiePanel';
import TablePanel from '../components/panels/TablePanel';

const ResponsiveGridLayout = WidthProvider(Responsive);
const GRID_COLS = 12;

const WIDGET_CATALOG = [
  {
    group: 'Charts', items: [
      { label: 'Bar Chart',    icon: '📊', type: 'bar',     defaultW: 5, defaultH: 5 },
      { label: 'Line Chart',   icon: '📈', type: 'line',    defaultW: 5, defaultH: 5 },
      { label: 'Pie Chart',    icon: '🥧', type: 'pie',     defaultW: 4, defaultH: 4 },
      { label: 'Area Chart',   icon: '🏔️', type: 'area',    defaultW: 5, defaultH: 5 },
      { label: 'Scatter Plot', icon: '✦',  type: 'scatter', defaultW: 5, defaultH: 5 },
    ]
  },
  { group: 'Tables', items: [{ label: 'Table',     icon: '🗂️', type: 'table', defaultW: 6, defaultH: 5 }] },
  { group: 'KPIs',   items: [{ label: 'KPI Value', icon: '🎯', type: 'kpi',   defaultW: 2, defaultH: 2 }] },
];

const TYPE_LABEL = {
  bar: 'Bar Chart', line: 'Line Chart', pie: 'Pie Chart',
  area: 'Area Chart', scatter: 'Scatter Plot', table: 'Table', kpi: 'KPI Value'
};

function genId() { return 'w_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6); }

// Place widgets left-to-right. When row is full, wrap to next row.
function findPosition(existing, newW) {
  if (!existing.length) return { x: 0, y: 0 };
  const maxRow = Math.max(...existing.map((w) => (w.y ?? 0) + (w.h ?? 1)));
  for (let row = 0; row <= maxRow + 1; row++) {
    for (let col = 0; col <= GRID_COLS - newW; col++) {
      const free = existing.every(({ x = 0, y = 0, w = 1, h = 1 }) => {
        const xOverlap = col < x + w && col + newW > x;
        const yOverlap = row < y + h && row + 1 > y;
        return !(xOverlap && yOverlap);
      });
      if (free) return { x: col, y: row };
    }
  }
  return { x: 0, y: maxRow + 1 };
}

function renderWidgetContent(widget, orders) {
  const props = { config: widget.config || {}, orders };
  switch (widget.type) {
    case 'bar': case 'line': case 'area': case 'scatter': return <ChartWidget {...props} />;
    case 'pie':   return <PieWidget {...props} />;
    case 'kpi':   return <KpiWidget {...props} />;
    case 'table': return <TableWidget {...props} />;
    default:      return null;
  }
}

export default function DashboardConfig() {
  const navigate = useNavigate();
  const { dashboardWidgets, fetchDashboard, saveDashboard, orders, fetchOrders } = useStore();
  const [widgets, setWidgets] = useState([]);
  const [selectedWidget, setSelectedWidget] = useState(null);
  const [openGroups, setOpenGroups] = useState({ Charts: true, Tables: true, KPIs: true });
  const [draggingCatalog, setDraggingCatalog] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const canvasRef = useRef(null);

  useEffect(() => { fetchDashboard(); fetchOrders(); }, []);
  useEffect(() => { setWidgets(dashboardWidgets.map((w) => ({ ...w }))); }, [dashboardWidgets]);

  const addWidget = (catalogItem) => {
    const id = genId();
    setWidgets((prev) => {
      const { x, y } = findPosition(prev, catalogItem.defaultW);
      return [...prev, {
        id,
        type: catalogItem.type,
        title: catalogItem.label,
        x, y,
        w: catalogItem.defaultW,
        h: catalogItem.defaultH,
        config: {
          title: catalogItem.label,
          w: catalogItem.defaultW,
          h: catalogItem.defaultH,
          type: catalogItem.type,
          // default axes for chart widgets so they show data immediately
          ...(['bar','line','area','scatter'].includes(catalogItem.type) && {
            xAxis: 'Product',
            yAxis: 'Total amount',
            color: '#6366f1',
          }),
          // default slice for pie widget
          ...(catalogItem.type === 'pie' && {
            chartData: 'Status',
            showLegend: true,
          }),
          // default metric for kpi widget
          ...(catalogItem.type === 'kpi' && {
            metric: 'Total amount',
            aggregation: 'Sum',
            dataFormat: 'Currency',
            decimalPrecision: 2,
          }),
          // default columns for table widget so it shows data immediately
          ...(catalogItem.type === 'table' && {
            columns: ['Customer name', 'Product', 'Quantity', 'Total amount', 'Status'],
            pagination: '10',
            sortBy: 'Order date',
          }),
        }
      }];
    });
  };

  const removeWidget = (id) => {
    setWidgets((prev) => prev.filter((w) => w.id !== id));
    if (selectedWidget?.id === id) setSelectedWidget(null);
  };

  const openSettings = (widget) => {
    setSelectedWidget({ ...widget, config: { type: widget.type, ...widget.config } });
  };

  const updateConfig = (key, value) => {
    setSelectedWidget((prev) => ({ ...prev, config: { ...prev.config, [key]: value } }));
  };

  const applySettings = () => {
    if (!selectedWidget) return;
    const cfg = selectedWidget.config;
    setWidgets((prev) => prev.map((w) => w.id === selectedWidget.id ? {
      ...w,
      title: cfg.title || TYPE_LABEL[w.type] || 'Untitled',
      w: Math.max(1, cfg.w || w.w),
      h: Math.max(1, cfg.h || w.h),
      config: cfg,
    } : w));
    setSelectedWidget(null);
  };

  const onLayoutChange = (layout) => {
    setWidgets((prev) => prev.map((w) => {
      const l = layout.find((li) => li.i === w.id);
      return l ? { ...w, x: l.x, y: l.y, w: l.w, h: l.h } : w;
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try { await saveDashboard(widgets); navigate('/admin/dashboard'); }
    finally { setSaving(false); }
  };

  const layouts = {
    lg: widgets.map((w) => ({ i: w.id, x: w.x ?? 0, y: w.y ?? 0, w: w.w, h: w.h })),
    md: widgets.map((w) => ({ i: w.id, x: Math.min(w.x ?? 0, 7), y: w.y ?? 0, w: Math.min(w.w, 8), h: w.h })),
    sm: widgets.map((w) => ({ i: w.id, x: 0, y: w.y ?? 0, w: Math.min(w.w, 4), h: w.h })),
  };

  const renderPanel = () => {
    if (!selectedWidget) return null;
    const { type } = selectedWidget;
    const panelProps = { config: selectedWidget.config || {}, onChange: updateConfig };
    return (
      <div className="settings-panel">
        <div className="panel-header" style={{
          background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
          color: '#fff', borderBottom: 'none'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 16 }}>
              {type === 'bar' || type === 'line' || type === 'area' || type === 'scatter' ? '📊'
                : type === 'pie' ? '🥧' : type === 'kpi' ? '🎯' : '🗂️'}
            </span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700 }}>Widget Settings</div>
              <div style={{ fontSize: 10, opacity: 0.75, fontWeight: 500 }}>{TYPE_LABEL[type]}</div>
            </div>
          </div>
          <button className="close-btn" style={{ color: 'rgba(255,255,255,0.8)' }} onClick={() => setSelectedWidget(null)}>✕</button>
        </div>
        <div className="panel-body">
          {(type === 'bar' || type === 'line' || type === 'area' || type === 'scatter') && <ChartPanel {...panelProps} />}
          {type === 'pie'   && <PiePanel   {...panelProps} />}
          {type === 'kpi'   && <KpiPanel   {...panelProps} />}
          {type === 'table' && <TablePanel {...panelProps} />}
        </div>
        <div className="panel-footer">
          <button className="btn-primary" style={{ width: '100%' }} onClick={applySettings}>Apply Changes</button>
        </div>
      </div>
    );
  };

  return (
    <div className="config-layout">
      {/* ── Sidebar ── */}
      <aside className="widget-sidebar">
        <div style={{ padding: '18px 16px 8px' }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#fff', letterSpacing: '-0.2px' }}>Widget Library</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Click or drag to canvas</div>
        </div>
        <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '8px 0' }} />
        {WIDGET_CATALOG.map((group) => (
          <div key={group.group}>
            <div className="group-header"
              onClick={() => setOpenGroups((p) => ({ ...p, [group.group]: !p[group.group] }))}>
              <span style={{ fontSize: 11 }}>{openGroups[group.group] ? '▾' : '▸'}</span>
              <span>{group.group}</span>
              <span style={{ marginLeft: 'auto', fontSize: 10, background: 'rgba(255,255,255,0.12)', padding: '1px 6px', borderRadius: 8, color: 'rgba(255,255,255,0.5)' }}>
                {group.items.length}
              </span>
            </div>
            {openGroups[group.group] && group.items.map((item) => (
              <div key={item.type} className="catalog-item" draggable
                onDragStart={(e) => { e.dataTransfer.effectAllowed = 'copy'; setDraggingCatalog(item); }}
                onDragEnd={() => setDraggingCatalog(null)}
                onClick={() => addWidget(item)}
                title={`Click or drag to add ${item.label}`}>
                <span style={{ fontSize: 16, width: 24, textAlign: 'center' }}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        ))}
      </aside>

      {/* ── Canvas ── */}
      <main
        className="canvas-area"
        ref={canvasRef}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (draggingCatalog) { addWidget(draggingCatalog); setDraggingCatalog(null); }
        }}
      >
        <div className="canvas-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16
            }}>🛠️</div>
            <div>
              <h2 style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.2px' }}>Dashboard Configuration</h2>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>
                {widgets.length} widget{widgets.length !== 1 ? 's' : ''} on canvas
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-secondary" onClick={() => navigate('/admin/dashboard')}>Cancel</button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {saving ? (
                <><span style={{ width: 13, height: 13, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />Saving…</>
              ) : '💾 Save Configuration'}
            </button>
          </div>
        </div>

        {widgets.length === 0 ? (
          <div className="canvas-empty">
            <div style={{ fontSize: 52, marginBottom: 4 }}>📊</div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)', marginBottom: 6 }}>Canvas is empty</div>
            <p style={{ maxWidth: 280 }}>Click a widget from the sidebar or drag it here to start building your dashboard</p>
          </div>
        ) : (
          <ResponsiveGridLayout
            className="layout"
            layouts={layouts}
            breakpoints={{ lg: 1200, md: 768, sm: 480 }}
            cols={{ lg: 12, md: 8, sm: 4 }}
            rowHeight={80}
            margin={[12, 12]}
            onLayoutChange={onLayoutChange}
            draggableHandle=".widget-drag-handle"
            isResizable
            isDraggable
            resizeHandles={['se']}
            compactType="horizontal"
            preventCollision={false}
          >
            {widgets.map((widget) => (
              <div key={widget.id} className="grid-widget">
                <div className="widget-drag-handle">
                  <span className="widget-title">{widget.title || TYPE_LABEL[widget.type] || widget.type}</span>
                  <span style={{
                    fontSize: 9, fontWeight: 700, letterSpacing: 0.5,
                    background: 'rgba(255,255,255,0.18)', color: 'rgba(255,255,255,0.9)',
                    padding: '2px 7px', borderRadius: 20, textTransform: 'uppercase', flexShrink: 0
                  }}>{TYPE_LABEL[widget.type] || widget.type}</span>
                  <div className="widget-actions" style={{ opacity: 1 }}>
                    <button className="icon-btn"
                      onClick={(e) => { e.stopPropagation(); openSettings(widget); }}
                      title="Settings">⚙️</button>
                    <button className="icon-btn"
                      onClick={(e) => { e.stopPropagation(); setDeleteConfirm(widget.id); }}
                      title="Delete" style={{ color: '#fca5a5' }}>🗑️</button>
                  </div>
                </div>
                <div className="widget-body">
                  {renderWidgetContent(widget, orders)}
                </div>
              </div>
            ))}
          </ResponsiveGridLayout>
        )}
      </main>

      {/* ── Settings Panel ── */}
      {renderPanel()}

      {/* ── Delete Confirm ── */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                background: 'linear-gradient(135deg, #fef2f2, #fee2e2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
              }}>🗑️</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>Remove Widget</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>This action cannot be undone</div>
              </div>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
              Are you sure you want to remove this widget from the dashboard?
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => { removeWidget(deleteConfirm); setDeleteConfirm(null); }}>Remove Widget</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
