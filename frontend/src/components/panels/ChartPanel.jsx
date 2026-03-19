import { HexColorPicker } from 'react-colorful';
import { useState } from 'react';

const axisOptions = ['Product','Quantity','Unit price','Total amount','Status','Created by','Order date'];
const typeLabels  = { bar: 'Bar Chart', line: 'Line Chart', area: 'Area Chart', scatter: 'Scatter Plot' };

const PanelLabel = ({ children }) => (
  <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 4 }}>
    {children}
  </label>
);

export default function ChartPanel({ config, onChange }) {
  const [showPicker, setShowPicker] = useState(false);

  return (
    <div className="panel-section">
      <PanelLabel>Widget Title</PanelLabel>
      <input value={config.title || ''} onChange={(e) => onChange('title', e.target.value)} placeholder="e.g. Monthly Revenue" />

      <PanelLabel>Chart Type</PanelLabel>
      <input value={typeLabels[config.type] || config.type} readOnly className="readonly" />

      <PanelLabel>Description</PanelLabel>
      <textarea value={config.description || ''} onChange={(e) => onChange('description', e.target.value)} rows={2} placeholder="Optional description…" style={{ resize: 'vertical' }} />

      <div className="row-2">
        <div>
          <PanelLabel>Width (cols)</PanelLabel>
          <input type="number" min={1} max={12} value={config.w || 5} onChange={(e) => onChange('w', Math.max(1, parseInt(e.target.value) || 1))} />
        </div>
        <div>
          <PanelLabel>Height (rows)</PanelLabel>
          <input type="number" min={1} value={config.h || 5} onChange={(e) => onChange('h', Math.max(1, parseInt(e.target.value) || 1))} />
        </div>
      </div>

      <PanelLabel>X-Axis Data</PanelLabel>
      <select value={config.xAxis || ''} onChange={(e) => onChange('xAxis', e.target.value)}>
        <option value="">— Select field —</option>
        {axisOptions.map((o) => <option key={o}>{o}</option>)}
      </select>

      <PanelLabel>Y-Axis Data</PanelLabel>
      <select value={config.yAxis || ''} onChange={(e) => onChange('yAxis', e.target.value)}>
        <option value="">— Select field —</option>
        {axisOptions.map((o) => <option key={o}>{o}</option>)}
      </select>

      <PanelLabel>Chart Color</PanelLabel>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div onClick={() => setShowPicker(p => !p)} style={{
          width: 32, height: 32, borderRadius: 8,
          background: config.color || '#6366f1',
          border: '2px solid var(--border)', cursor: 'pointer',
          boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
          transition: 'transform 0.15s',
        }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={e => e.currentTarget.style.transform = ''}
        />
        <input value={config.color || '#6366f1'} onChange={(e) => onChange('color', e.target.value)}
          style={{ width: 100, fontFamily: 'monospace', fontSize: 12 }} placeholder="#hex" />
      </div>
      {showPicker && (
        <div style={{ marginTop: 10, borderRadius: 10, overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
          <HexColorPicker color={config.color || '#6366f1'} onChange={(c) => onChange('color', c)} style={{ width: '100%' }} />
        </div>
      )}

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '8px 10px', background: 'var(--bg)', borderRadius: 8, marginTop: 4 }}>
        <input type="checkbox" checked={!!config.showLabel} onChange={(e) => onChange('showLabel', e.target.checked)} />
        <span style={{ fontSize: 13, fontWeight: 500 }}>Show data labels</span>
      </label>
    </div>
  );
}
