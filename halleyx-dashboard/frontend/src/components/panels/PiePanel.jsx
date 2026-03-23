const PanelLabel = ({ children }) => (
  <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 4 }}>
    {children}
  </label>
);

export default function PiePanel({ config, onChange }) {
  const dataOptions = ['Product','Quantity','Unit price','Total amount','Status','Created by'];

  return (
    <div className="panel-section">
      <PanelLabel>Widget Title</PanelLabel>
      <input value={config.title || ''} onChange={(e) => onChange('title', e.target.value)} placeholder="e.g. Orders by Status" />

      <PanelLabel>Widget Type</PanelLabel>
      <input value="Pie Chart" readOnly className="readonly" />

      <PanelLabel>Description</PanelLabel>
      <textarea value={config.description || ''} onChange={(e) => onChange('description', e.target.value)} rows={2} placeholder="Optional description…" style={{ resize: 'vertical' }} />

      <div className="row-2">
        <div>
          <PanelLabel>Width (cols)</PanelLabel>
          <input type="number" min={1} max={12} value={config.w || 4} onChange={(e) => onChange('w', Math.max(1, parseInt(e.target.value) || 1))} />
        </div>
        <div>
          <PanelLabel>Height (rows)</PanelLabel>
          <input type="number" min={1} value={config.h || 4} onChange={(e) => onChange('h', Math.max(1, parseInt(e.target.value) || 1))} />
        </div>
      </div>

      <PanelLabel>Slice Data</PanelLabel>
      <select value={config.chartData || ''} onChange={(e) => onChange('chartData', e.target.value)}>
        <option value="">— Select field —</option>
        {dataOptions.map((o) => <option key={o}>{o}</option>)}
      </select>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '8px 10px', background: 'var(--bg)', borderRadius: 8, marginTop: 4 }}>
        <input type="checkbox" checked={!!config.showLegend} onChange={(e) => onChange('showLegend', e.target.checked)} />
        <span style={{ fontSize: 13, fontWeight: 500 }}>Show legend</span>
      </label>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '8px 10px', background: 'var(--bg)', borderRadius: 8 }}>
        <input type="checkbox" checked={!!config.showLabels} onChange={(e) => onChange('showLabels', e.target.checked)} />
        <span style={{ fontSize: 13, fontWeight: 500 }}>Show slice labels</span>
      </label>
    </div>
  );
}
