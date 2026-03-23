import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, LabelList, ResponsiveContainer,
} from 'recharts';

const fieldMap = {
  Product: 'product', Quantity: 'quantity', 'Unit price': 'unitPrice',
  'Total amount': 'totalAmount', Status: 'status', 'Created by': 'createdBy',
  'Order date': 'orderDate',
};

function buildChartData(orders, xKey, yKey) {
  const map = {};
  orders.forEach((o) => {
    const xVal = o[xKey] ?? 'N/A';
    const yVal = parseFloat(o[yKey]) || 0;
    map[xVal] = (map[xVal] || 0) + yVal;
  });
  return Object.entries(map).map(([x, y]) => ({ x, y }));
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(255,255,255,0.97)', border: '1px solid var(--border-light)',
      borderRadius: 12, padding: '10px 16px',
      boxShadow: 'var(--shadow-lg)', fontSize: 12,
      backdropFilter: 'blur(8px)',
    }}>
      <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)' }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--text)' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, display: 'inline-block', flexShrink: 0 }} />
          <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{p.name}:</span>
          <span style={{ color: p.color }}>{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function ChartWidget({ config, orders }) {
  const { type, xAxis, yAxis, color = '#6366f1', showLabel } = config;
  const xKey = fieldMap[xAxis] || 'product';
  const yKey = fieldMap[yAxis] || 'totalAmount';
  const data = buildChartData(orders, xKey, yKey);
  const fill = color || '#6366f1';
  const gradId = `areaGrad_${fill.replace('#', '')}`;

  if (!data.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', gap: 8 }}>
        <span style={{ fontSize: 28, opacity: 0.4 }}>📊</span>
        <span style={{ fontSize: 12, fontWeight: 500 }}>Select X and Y axis in settings</span>
      </div>
    );
  }

  const commonProps = { data, margin: { top: 12, right: 12, left: -8, bottom: 40 } };

  const axis = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
      <XAxis dataKey="x" tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 500 }} angle={-30} textAnchor="end" axisLine={false} tickLine={false} />
      <YAxis tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 500 }} axisLine={false} tickLine={false} />
      <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
      <Legend iconType="circle" iconSize={7} formatter={(v) => <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500 }}>{v}</span>} />
    </>
  );

  const label = showLabel
    ? <LabelList dataKey="y" position="top" style={{ fontSize: 9, fill: '#64748b' }} formatter={(v) => v.toLocaleString()} />
    : null;

  return (
    <ResponsiveContainer width="100%" height="100%">
      {type === 'bar' ? (
        <BarChart {...commonProps}>
          {axis}
          <Bar dataKey="y" fill={fill} name={yAxis} radius={[4, 4, 0, 0]}>{label}</Bar>
        </BarChart>
      ) : type === 'line' ? (
        <LineChart {...commonProps}>
          {axis}
          <Line type="monotone" dataKey="y" stroke={fill} name={yAxis} dot={{ r: 3, fill }} strokeWidth={2}>{label}</Line>
        </LineChart>
      ) : type === 'area' ? (
        <AreaChart {...commonProps}>
          {axis}
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={fill} stopOpacity={0.25} />
              <stop offset="95%" stopColor={fill} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="y" stroke={fill} fill={`url(#${gradId})`} name={yAxis} strokeWidth={2}>{label}</Area>
        </AreaChart>
      ) : type === 'scatter' ? (
        <ScatterChart {...commonProps}>
          {axis}
          <Scatter data={data} fill={fill} name={yAxis} />
        </ScatterChart>
      ) : null}
    </ResponsiveContainer>
  );
}
