const fieldMap = {
  'Customer ID': '_id', 'Customer name': 'firstName', 'Email id': 'email',
  Address: 'street', 'Order date': 'orderDate', Product: 'product',
  'Created by': 'createdBy', Status: 'status', 'Total amount': 'totalAmount',
  'Unit price': 'unitPrice', Quantity: 'quantity',
};

const numericFields = ['Total amount', 'Unit price', 'Quantity'];

const METRIC_META = {
  'Total amount': { icon: '💰', grad: 'linear-gradient(135deg,#6366f1,#818cf8)', glow: 'rgba(99,102,241,0.3)' },
  'Unit price':   { icon: '🏷️', grad: 'linear-gradient(135deg,#06b6d4,#67e8f9)', glow: 'rgba(6,182,212,0.3)' },
  Quantity:       { icon: '📦', grad: 'linear-gradient(135deg,#f59e0b,#fbbf24)', glow: 'rgba(245,158,11,0.3)' },
  Status:         { icon: '📊', grad: 'linear-gradient(135deg,#10b981,#34d399)', glow: 'rgba(16,185,129,0.3)' },
  Product:        { icon: '🛒', grad: 'linear-gradient(135deg,#8b5cf6,#a78bfa)', glow: 'rgba(139,92,246,0.3)' },
  'Created by':   { icon: '👤', grad: 'linear-gradient(135deg,#ec4899,#f9a8d4)', glow: 'rgba(236,72,153,0.3)' },
  'Order date':   { icon: '📅', grad: 'linear-gradient(135deg,#ef4444,#f87171)', glow: 'rgba(239,68,68,0.3)' },
  'Email id':     { icon: '✉️', grad: 'linear-gradient(135deg,#14b8a6,#5eead4)', glow: 'rgba(20,184,166,0.3)' },
  'Customer name':{ icon: '👥', grad: 'linear-gradient(135deg,#f97316,#fb923c)', glow: 'rgba(249,115,22,0.3)' },
};

const DEFAULT_META = { icon: '📈', grad: 'linear-gradient(135deg,#6366f1,#818cf8)', glow: 'rgba(99,102,241,0.3)' };

export default function KpiWidget({ config, orders }) {
  const { metric, aggregation, dataFormat, decimalPrecision = 0 } = config;
  const key = fieldMap[metric] || 'totalAmount';
  const isNumeric = numericFields.includes(metric);

  let value = 0;
  const nums = orders.map((o) => parseFloat(o[key]) || 0);
  if (aggregation === 'Sum' && isNumeric)     value = nums.reduce((a, b) => a + b, 0);
  else if (aggregation === 'Average' && isNumeric) value = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
  else                                         value = orders.length; // Count (default for all)

  const precision = Number(decimalPrecision) || 0;
  const formatted = dataFormat === 'Currency' ? `$${value.toFixed(precision)}` : value.toFixed(precision);
  const meta = METRIC_META[metric] || DEFAULT_META;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '100%', gap: 12, padding: 12,
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background glow */}
      <div style={{
        position: 'absolute', width: 120, height: 120, borderRadius: '50%',
        background: meta.glow, filter: 'blur(32px)', opacity: 0.5,
        top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: 58, height: 58, borderRadius: 18,
        background: meta.grad,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 26, boxShadow: `0 6px 20px ${meta.glow}`,
        position: 'relative',
      }}>
        {meta.icon}
      </div>

      <div style={{ textAlign: 'center', position: 'relative' }}>
        <div style={{
          fontSize: 34, fontWeight: 900, letterSpacing: '-1.5px',
          background: meta.grad,
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          lineHeight: 1,
        }}>
          {formatted}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, fontWeight: 600, letterSpacing: '0.2px' }}>
          {metric || 'Metric'}
        </div>
        {aggregation && (
          <div style={{
            fontSize: 10, color: 'var(--primary)', marginTop: 6,
            background: 'var(--primary-light)', padding: '3px 10px',
            borderRadius: 20, display: 'inline-block', fontWeight: 700,
            letterSpacing: 0.5, border: '1px solid rgba(99,102,241,0.2)',
          }}>
            {aggregation}
          </div>
        )}
      </div>
    </div>
  );
}
