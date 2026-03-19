const PanelLabel = ({ children }) => (
  <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 4 }}>
    {children}
  </label>
);

const METRICS = ['Customer ID','Customer name','Email id','Address','Order date','Product','Created by','Status','Total amount','Unit price','Quantity'];
const NUMERIC_METRICS = ['Total amount','Unit price','Quantity'];

export default function KpiPanel({ config, onChange }) {
  const isNumeric = NUMERIC_METRICS.includes(config.metric);

  const handleMetricChange = (metric) => {
    onChange('metric', metric);
    // If switching away from numeric, reset aggregation to Count (always valid)
    if (!NUMERIC_METRICS.includes(metric) && config.aggregation && config.aggregation !== 'Count') {
      onChange('aggregation', 'Count');
    }
  };

  return (
    <div className="panel-section">
      <PanelLabel>Widget Title</PanelLabel>
      <input value={config.title || ''} onChange={(e) => onChange('title', e.target.value)} placeholder="e.g. Total Revenue" />

      <PanelLabel>Widget Type</PanelLabel>
      <input value="KPI Value" readOnly className="readonly" />

      <PanelLabel>Description</PanelLabel>
      <textarea value={config.description || ''} onChange={(e) => onChange('description', e.target.value)} rows={2} placeholder="Optional description…" style={{ resize: 'vertical' }} />

      <div className="row-2">
        <div>
          <PanelLabel>Width (cols)</PanelLabel>
          <input type="number" min={1} max={12} value={config.w || 2} onChange={(e) => onChange('w', Math.max(1, parseInt(e.target.value) || 1))} />
        </div>
        <div>
          <PanelLabel>Height (rows)</PanelLabel>
          <input type="number" min={1} value={config.h || 2} onChange={(e) => onChange('h', Math.max(1, parseInt(e.target.value) || 1))} />
        </div>
      </div>

      <PanelLabel>Metric</PanelLabel>
      <select value={config.metric || ''} onChange={(e) => handleMetricChange(e.target.value)}>
        <option value="">— Select metric —</option>
        {METRICS.map((m) => <option key={m}>{m}</option>)}
      </select>

      <PanelLabel>Aggregation</PanelLabel>
      <select value={config.aggregation || ''} onChange={(e) => onChange('aggregation', e.target.value)}>
        <option value="">— Select —</option>
        <option value="Count">Count</option>
        {isNumeric && <option value="Sum">Sum</option>}
        {isNumeric && <option value="Average">Average</option>}
      </select>
      {!isNumeric && config.metric && (
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Sum / Average only available for numeric metrics</span>
      )}

      <div className="row-2">
        <div>
          <PanelLabel>Data Format</PanelLabel>
          <select value={config.dataFormat || 'Number'} onChange={(e) => onChange('dataFormat', e.target.value)}>
            <option>Number</option>
            <option>Currency</option>
          </select>
        </div>
        <div>
          <PanelLabel>Decimal Places</PanelLabel>
          <input type="number" min={0} max={4} value={config.decimalPrecision ?? 0}
            onChange={(e) => onChange('decimalPrecision', Math.max(0, parseInt(e.target.value) || 0))} />
        </div>
      </div>
    </div>
  );
}
