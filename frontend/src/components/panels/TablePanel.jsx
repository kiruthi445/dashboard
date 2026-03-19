import { HexColorPicker } from 'react-colorful';
import { useState } from 'react';

const allColumns = ['Customer ID','Customer name','Email id','Phone number','Address','Order ID','Order date','Product','Quantity','Unit price','Total amount','Status','Created by'];

const PanelLabel = ({ children }) => (
  <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 4 }}>
    {children}
  </label>
);

export default function TablePanel({ config, onChange }) {
  const [showPicker, setShowPicker] = useState(false);
  const selected = config.columns || [];
  const filters  = config.filters  || [{ field: '', value: '' }];

  const toggleCol = (col) => {
    const next = selected.includes(col) ? selected.filter((c) => c !== col) : [...selected, col];
    onChange('columns', next);
  };

  const updateFilter = (i, key, val) => {
    const next = [...filters];
    next[i] = { ...next[i], [key]: val };
    onChange('filters', next);
  };

  return (
    <div className="panel-section">
      <PanelLabel>Widget Title</PanelLabel>
      <input value={config.title || ''} onChange={(e) => onChange('title', e.target.value)} placeholder="e.g. Recent Orders" />

      <PanelLabel>Widget Type</PanelLabel>
      <input value="Table" readOnly className="readonly" />

      <PanelLabel>Description</PanelLabel>
      <textarea value={config.description || ''} onChange={(e) => onChange('description', e.target.value)} rows={2} placeholder="Optional description…" style={{ resize: 'vertical' }} />

      <div className="row-2">
        <div>
          <PanelLabel>Width (cols)</PanelLabel>
          <input type="number" min={1} max={12} value={config.w || 6} onChange={(e) => onChange('w', Math.max(1, parseInt(e.target.value) || 1))} />
        </div>
        <div>
          <PanelLabel>Height (rows)</PanelLabel>
          <input type="number" min={1} value={config.h || 5} onChange={(e) => onChange('h', Math.max(1, parseInt(e.target.value) || 1))} />
        </div>
      </div>

      <PanelLabel>Visible Columns</PanelLabel>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: 10, background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
        {allColumns.map((col) => (
          <label key={col} style={{
            display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, cursor: 'pointer',
            padding: '3px 8px', borderRadius: 6,
            background: selected.includes(col) ? 'var(--primary-light)' : '#fff',
            color: selected.includes(col) ? 'var(--primary)' : 'var(--text-muted)',
            border: `1px solid ${selected.includes(col) ? 'var(--primary)' : 'var(--border)'}`,
            fontWeight: selected.includes(col) ? 600 : 400,
            transition: 'all 0.15s',
          }}>
            <input type="checkbox" checked={selected.includes(col)} onChange={() => toggleCol(col)} style={{ display: 'none' }} />
            {selected.includes(col) ? '✓ ' : ''}{col}
          </label>
        ))}
      </div>

      <div className="row-2">
        <div>
          <PanelLabel>Sort By Field</PanelLabel>
          <select value={config.sortBy || ''} onChange={(e) => onChange('sortBy', e.target.value)}>
            <option value="">— None —</option>
            <option value="Order date">Order date</option>
            <option value="Total amount">Total amount</option>
            <option value="Quantity">Quantity</option>
            <option value="Status">Status</option>
            <option value="Product">Product</option>
          </select>
        </div>
        <div>
          <PanelLabel>Sort Direction</PanelLabel>
          <select value={config.sortDir || 'Descending'} onChange={(e) => onChange('sortDir', e.target.value)}>
            <option value="Descending">Descending</option>
            <option value="Ascending">Ascending</option>
          </select>
        </div>
      </div>

      <div className="row-2">
        <div>
          <PanelLabel>Rows per page</PanelLabel>
          <select value={config.pagination || ''} onChange={(e) => onChange('pagination', e.target.value)}>
            <option value="">— None —</option>
            <option>5</option>
            <option>10</option>
            <option>15</option>
            <option>20</option>
          </select>
        </div>
        <div>
          <PanelLabel>Font Size</PanelLabel>
          <input type="number" min={12} max={18} value={config.fontSize || 13}
            onChange={(e) => onChange('fontSize', Math.min(18, Math.max(12, parseInt(e.target.value) || 13)))} />
        </div>
      </div>

      <div>
        <PanelLabel>Header Color</PanelLabel>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div onClick={() => setShowPicker(p => !p)} style={{
            width: 32, height: 32, borderRadius: 8,
            background: config.headerBg || '#6366f1',
            border: '2px solid var(--border)', cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0,0,0,0.1)', transition: 'transform 0.15s',
          }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={e => e.currentTarget.style.transform = ''}
          />
          <input value={config.headerBg || '#6366f1'} onChange={(e) => onChange('headerBg', e.target.value)}
            style={{ fontFamily: 'monospace', fontSize: 12, width: 100 }} placeholder="#hex" />
        </div>
        {showPicker && (
          <div style={{ marginTop: 8, borderRadius: 10, overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
            <HexColorPicker color={config.headerBg || '#6366f1'} onChange={(c) => onChange('headerBg', c)} style={{ width: '100%' }} />
          </div>
        )}
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '8px 10px', background: 'var(--bg)', borderRadius: 8 }}>
        <input type="checkbox" checked={!!config.applyFilter} onChange={(e) => onChange('applyFilter', e.target.checked)} />
        <span style={{ fontSize: 13, fontWeight: 500 }}>Apply column filters</span>
      </label>

      {config.applyFilter && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 10, background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
          {filters.map((f, i) => (
            <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <select value={f.field} onChange={(e) => updateFilter(i, 'field', e.target.value)} style={{ flex: 1 }}>
                <option value="">Field</option>
                {allColumns.map((c) => <option key={c}>{c}</option>)}
              </select>
              <input placeholder="Value" value={f.value} onChange={(e) => updateFilter(i, 'value', e.target.value)} style={{ flex: 1 }} />
              {filters.length > 1 && (
                <button onClick={() => onChange('filters', filters.filter((_, j) => j !== i))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: 16, padding: '0 4px' }}>✕</button>
              )}
            </div>
          ))}
          <button className="btn-outline" style={{ alignSelf: 'flex-start', marginTop: 4 }}
            onClick={() => onChange('filters', [...filters, { field: '', value: '' }])}>+ Add Filter</button>
        </div>
      )}
    </div>
  );
}
