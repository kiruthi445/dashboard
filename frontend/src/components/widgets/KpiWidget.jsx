const fieldMap = {
  'Customer ID': '_id', 'Customer name': 'firstName', 'Email id': 'email',
  Address: 'street', 'Order date': 'orderDate', Product: 'product',
  'Created by': 'createdBy', Status: 'status', 'Total amount': 'totalAmount',
  'Unit price': 'unitPrice', Quantity: 'quantity',
};

const numericFields = ['Total amount', 'Unit price', 'Quantity'];

const METRIC_ICONS = {
  'Total amount': '💰', 'Unit price': '🏷️', Quantity: '📦',
  Status: '📊', Product: '🛒', 'Created by': '👤',
  'Order date': '📅', 'Email id': '✉️', 'Customer name': '👥',
};

const GRADIENTS = [
  'linear-gradient(135deg,#6366f1,#818cf8)',
  'linear-gradient(135deg,#10b981,#34d399)',
  'linear-gradient(135deg,#f59e0b,#fbbf24)',
  'linear-gradient(135deg,#ef4444,#f87171)',
  'linear-gradient(135deg,#06b6d4,#67e8f9)',
];

export default function KpiWidget({ config, orders }) {
  const { metric, aggregation, dataFormat, decimalPrecision = 0 } = config;
  const key = fieldMap[metric] || 'totalAmount';
  const isNumeric = numericFields.includes(metric);

  let value = 0;
  if (isNumeric) {
    const nums = orders.map((o) => parseFloat(o[key]) || 0);
    if (aggregation === 'Sum')         value = nums.reduce((a, b) => a + b, 0);
    else if (aggregation === 'Average') value = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
    else                                value = orders.length;
  } else {
    value = orders.length;
  }

  const precision  = Number(decimalPrecision) || 0;
  const formatted  = dataFormat === 'Currency' ? `$${value.toFixed(precision)}` : value.toFixed(precision);
  const icon       = METRIC_ICONS[metric] || '📈';
  const grad       = GRADIENTS[Object.keys(METRIC_ICONS).indexOf(metric) % GRADIENTS.length] || GRADIENTS[0];

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '100%', gap: 10, padding: 8,
    }}>
      <div style={{
        width: 52, height: 52, borderRadius: 14,
        background: grad,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 24, boxShadow: '0 4px 12px rgba(99,102,241,0.25)',
      }}>
        {icon}
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          fontSize: 32, fontWeight: 800, letterSpacing: '-1px',
          background: grad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          lineHeight: 1.1,
        }}>
          {formatted}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontWeight: 600 }}>
          {metric || 'Metric'}
        </div>
        {aggregation && (
          <div style={{
            fontSize: 10, color: 'var(--primary)', marginTop: 3,
            background: 'var(--primary-light)', padding: '2px 8px',
            borderRadius: 10, display: 'inline-block', fontWeight: 700,
            letterSpacing: 0.3,
          }}>
            {aggregation}
          </div>
        )}
      </div>
    </div>
  );
}
